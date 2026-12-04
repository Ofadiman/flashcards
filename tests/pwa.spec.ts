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

test("a quick Later click keeps the update prompt dismissed", async ({
  browser,
}) => {
  const server = await startPwaServer();
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(`${server.url}#/css/quiz`);
    await waitForWorker(page);
    await expect(page.getByText("3 of 3 cards left")).toBeVisible();
    const dismissed = page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          // Act before Workbox's delayed waiting event, like a fast user click.
          const observer = new MutationObserver(() => {
            const button = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                '[role="status"] button',
              ),
            ).find((button) => button.textContent === "Later");
            if (button) {
              observer.disconnect();
              button.click();
              resolve();
            }
          });
          observer.observe(document.body, { childList: true, subtree: true });
        }),
    );
    server.update();
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.getRegistration())!.update();
    });
    await dismissed;
    // The library emits a second notification after a 200 ms waiting timer.
    await page.waitForTimeout(500);
    await expect(page.getByRole("status", { name: "App update" })).toHaveCount(
      0,
    );
    await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  } finally {
    await context.close();
    await server.close();
  }
});

test("a preloaded quiz still opens offline after another tab updates", async ({
  browser,
}) => {
  const server = await startPwaServer();
  const context = await browser.newContext();
  try {
    const deferred = await context.newPage();
    const quizRequests: string[] = [];
    deferred.on("request", (request) => {
      if (/\/quiz-[^/]+\.js$/.test(new URL(request.url()).pathname))
        quizRequests.push(request.url());
    });
    await deferred.goto(server.url);
    await waitForWorker(deferred);
    const quizLink = deferred
      .getByRole("link", { name: "Quiz", exact: true })
      .first();
    await quizLink.hover();
    await expect.poll(() => quizRequests.length).toBeGreaterThan(0);

    const accepting = await context.newPage();
    await accepting.goto(`${server.url}#/css/quiz`);
    await expect(accepting.getByText("3 of 3 cards left")).toBeVisible();
    server.update();
    await accepting.evaluate(async () => {
      await (await navigator.serviceWorker.getRegistration())!.update();
    });
    await deferred.getByRole("button", { name: "Later", exact: true }).click();
    await accepting
      .getByRole("button", { name: "Reload", exact: true })
      .click();
    await expect(accepting.locator('script[src*="/assets/v2-"]')).toHaveCount(
      1,
    );
    await expect(accepting.getByText("3 of 3 cards left")).toBeVisible();

    await context.setOffline(true);
    await quizLink.click();
    await expect(deferred.locator(".cursor-grab").last()).toBeVisible();
    await expect(deferred.getByText("3 of 3 cards left")).toBeVisible();
  } finally {
    await context.close();
    await server.close();
  }
});
