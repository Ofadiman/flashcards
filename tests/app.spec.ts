import { expect, test } from "@playwright/test";
import { loadTopics } from "../scripts/content";

const topics = await loadTopics();
const base = "/flashcards/";

test("the home page links every topic to its learning and quiz modes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base);
  await expect(page).toHaveTitle("Flash Cards");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
  for (const topic of topics) {
    const row = page.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: topic.title, exact: true }),
    });
    await expect(
      row.getByRole("link", { name: "Learn", exact: true }),
    ).toHaveAttribute("href", `${base}#/${topic.slug}/learn`);
    await expect(
      row.getByRole("link", { name: "Quiz", exact: true }),
    ).toHaveAttribute("href", `${base}#/${topic.slug}/quiz`);
  }
  expect(errors).toEqual([]);
});

for (const topic of topics)
  test(`${topic.title} renders every question, paragraph, inline code span, and code block`, async ({
    page,
  }) => {
    await page.goto(`${base}#/${topic.slug}/learn`);
    await expect(page).toHaveTitle(`Learn ${topic.title} | Flash Cards`);
    const sections = page.locator("article section");
    await expect(sections).toHaveCount(topic.cards.length);
    for (const [index, card] of topic.cards.entries()) {
      const section = sections.nth(index);
      await expect(section.getByRole("heading", { level: 2 })).toHaveText(
        card.question.map((node) => node.value).join(""),
      );
      const paragraphs = card.answer.filter(
        (block) => block.type === "paragraph",
      );
      await expect(section.locator("p")).toHaveText(
        paragraphs.map((block) =>
          block.children.map((node) => node.value).join(""),
        ),
      );
      const blocks = card.answer.filter((block) => block.type === "code");
      await expect(section.locator("pre code")).toHaveText(
        blocks.map((block) => block.value),
      );
      if (blocks.length)
        await expect(section.locator("pre .line span").first()).toHaveAttribute(
          "style",
          /color/,
        );
      const inline = [
        ...card.question,
        ...paragraphs.flatMap((block) => block.children),
      ].filter((node) => node.type === "inlineCode");
      await expect(section.locator("code:not(pre code)")).toHaveText(
        inline.map((node) => node.value),
      );
    }
    await expect(
      page.getByRole("navigation").getByRole("link", { name: "Learn" }),
    ).toHaveAttribute("aria-current", "page");
    await page.reload();
    await expect(sections).toHaveCount(topic.cards.length);
  });

test("navigation, refresh, browser history, and unknown routes work under the Pages base", async ({
  page,
}) => {
  await page.goto(base);
  await page.getByRole("link", { name: "Learn", exact: true }).first().click();
  await expect(page).toHaveURL(/#\/css\/learn$/);
  await expect(page).toHaveTitle("Learn CSS | Flash Cards");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Quiz" })
    .click();
  await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  await expect(page).toHaveTitle("CSS quiz | Flash Cards");
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Quiz" }),
  ).toHaveAttribute("aria-current", "page");
  await page.reload();
  await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  await page.goBack();
  await expect(page.locator("article section")).toHaveCount(3);
  await expect(page).toHaveTitle("Learn CSS | Flash Cards");
  await page.goForward();
  await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  await expect(page).toHaveTitle("CSS quiz | Flash Cards");
  for (const route of [
    "/missing/learn",
    "/react/missing",
    "/missing",
    ...topics.flatMap(({ slug }) => [`/${slug}`, `/${slug}/`]),
  ]) {
    await page.goto(`${base}#${route}`);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page).toHaveTitle("Page not found | Flash Cards");
    await expect(page.locator("head > title")).toHaveCount(1);
    await page.getByRole("link", { name: "Back to topics" }).click();
    await expect(page).toHaveTitle("Flash Cards");
  }
});

test("quiz click, keyboard flip, left requeue, right dismissal, completion, restart, and learning link work", async ({
  page,
}) => {
  await page.goto(`${base}#/css/quiz`);
  const card = page.locator(".cursor-grab").last();
  const question = card.getByRole("heading", { level: 2 });
  const firstQuestion = await question.innerText();
  await card.click();
  await expect(card.locator("p").first()).toBeVisible();
  await expect
    .poll(async () => {
      const cardBounds = await card.boundingBox();
      const codeBounds = await card.locator("pre").last().boundingBox();
      if (!cardBounds || !codeBounds)
        throw new Error("Quiz answer code is missing");
      return Math.round(
        cardBounds.y + cardBounds.height - codeBounds.y - codeBounds.height,
      );
    })
    .toBe(25);

  await page.keyboard.press("Space");
  await expect(question).toHaveText(firstQuestion);
  await page.keyboard.press("Enter");
  await expect(card.locator("p").first()).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  await expect(page.locator(".cursor-grab")).toHaveCount(1);
  await expect(question).not.toHaveText(firstQuestion);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("2 of 3 cards left")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".cursor-grab")).toHaveCount(1);
  await expect(question).toHaveText(firstQuestion);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("You went through all 3 cards.")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("0 of 3 cards left")).toBeVisible();
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByText("3 of 3 cards left")).toBeVisible();
  for (let count = 2; count >= 0; count--) {
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText(`${count} of 3 cards left`)).toBeVisible();
  }
  await page.getByRole("link", { name: "Back to learning" }).click();
  await expect(page.locator("article section")).toHaveCount(3);
});

test("dragging cards left requeues them and dragging right dismisses them", async ({
  page,
}) => {
  await page.goto(`${base}#/css/quiz`);
  const card = page.locator(".cursor-grab").last();
  const original = await card.getByRole("heading").innerText();
  for (const distance of [-220, 220]) {
    const box = await card.boundingBox();
    if (!box) throw new Error("Quiz card is missing");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 12 });
    await page.mouse.up();
    await expect(
      page.getByText(`${distance < 0 ? 3 : 2} of 3 cards left`),
    ).toBeVisible();
    await expect(card.getByRole("heading")).not.toHaveText(original);
    await expect(card.locator("p")).toHaveCount(0);
  }
});

test("the app loads with local font assets and dark-mode code highlighting", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  const badRequests: string[] = [];
  page.on("requestfailed", (request) => badRequests.push(request.url()));
  await page.goto(`${base}#/react/learn`);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(10, 10, 10)",
  );
  expect(
    await page.evaluate(() =>
      document.fonts.check('16px "Roboto Mono Variable"'),
    ),
  ).toBe(true);
  await expect(page.locator("pre").first()).toHaveAttribute(
    "style",
    /light-dark/,
  );
  expect(badRequests).toEqual([]);
});
