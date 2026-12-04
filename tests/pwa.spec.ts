import { expect, test, type Page } from "@playwright/test";
import { loadTopics } from "../scripts/content";
import { startPwaServer } from "./helpers/pwa-server";

const base = "/flashcards/";
const topics = await loadTopics();

async function waitForWorker(page: Page) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  return page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
}

test("the install manifest and icons use the GitHub Pages scope", async ({
  page,
  request,
}) => {
  await page.goto(base);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    `${base}manifest.webmanifest`,
  );
  const response = await request.get(`${base}manifest.webmanifest`);
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    id: base,
    name: "Flash Cards",
    start_url: base,
    scope: base,
    display: "standalone",
  });
  expect(manifest.icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ sizes: "192x192", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "any" }),
      expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
    ]),
  );
  for (const icon of manifest.icons as { src: string; sizes: string }[]) {
    const dimensions = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = new URL(
        src,
        new URL("manifest.webmanifest", document.baseURI),
      ).href;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, icon.src);
    expect(dimensions).toEqual(icon.sizes.split("x").map(Number));
  }
  const apple = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect(apple).toBe(`${base}icons/apple-touch-icon.png`);
  expect((await request.get(apple!)).ok()).toBe(true);
  const client = await page.context().newCDPSession(page);
  const result = await client.send("Page.getAppManifest");
  expect(result.errors).toEqual([]);
});

test("one visit caches every topic, quiz chunk, and font for offline use", async ({
  page,
  context,
}) => {
  await page.goto(base);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
  const scope = await waitForWorker(page);
  expect(new URL(scope).pathname).toBe(base);
  const cachedPaths = await page.evaluate(async () => {
    const names = await caches.keys();
    const requests = await Promise.all(
      names.map(async (name) => (await caches.open(name)).keys()),
    );
    return requests.flat().map((request) => new URL(request.url).pathname);
  });
  expect(cachedPaths.some((url) => url.endsWith(".woff2"))).toBe(true);
  expect(cachedPaths).toContain(`${base}manifest.webmanifest`);
  expect(cachedPaths.every((url) => url.startsWith(base))).toBe(true);

  // No topic page has been visited yet: lazy route/quiz chunks must come from precache.
  await context.setOffline(true);
  for (const topic of topics) {
    await page.goto(`${base}#/${topic.slug}/learn`);
    await expect(page.locator("article section")).toHaveCount(
      topic.cards.length,
    );
    await page.reload();
    await expect(page).toHaveTitle(`Learn ${topic.title} | Flash Cards`);
    await expect(page.locator("article section")).toHaveCount(
      topic.cards.length,
    );
    await page.goto(`${base}#/${topic.slug}/quiz`);
    const card = page.locator(".cursor-grab").last();
    await expect(card.getByRole("heading", { level: 2 })).toBeVisible();
    await card.click();
    await expect(card.locator("p, pre").first()).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByText(
        `${topic.cards.length - 1} of ${topic.cards.length} cards left`,
      ),
    ).toBeVisible();
  }
  await page.goto(`${base}#/react`);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

for (const action of ["Later", "Reload"]) {
  test(`an update preserves a quiz until the user chooses ${action}`, async ({
    browser,
  }, testInfo) => {
    const server = await startPwaServer();
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      await page.goto(`${server.url}#/css/quiz`);
      await waitForWorker(page);
      const card = page.locator(".cursor-grab").last();
      await card.click();
      await expect(card.locator("p, pre").first()).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText("2 of 3 cards left")).toBeVisible();

      server.update();
      await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration)
          throw new Error("Missing service worker registration.");
        await registration.update();
      });
      const notification = page.getByRole("status", { name: "App update" });
      await expect(notification).toBeVisible();
      await expect(page.getByText("2 of 3 cards left")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("update-prompt.png") });
      if (action === "Reload") await context.setOffline(true);
      await notification
        .getByRole("button", { name: action, exact: true })
        .click();
      await expect(notification).toHaveCount(0);
      await expect(
        page.getByText(`${action === "Reload" ? 3 : 2} of 3 cards left`),
      ).toBeVisible();
    } finally {
      await context.close();
      await server.close();
    }
  });
}
