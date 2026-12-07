import { expect } from "@playwright/test";
import css from "../../content/css.ts";
import { test } from "../helpers/coverage";

const TOPIC_CHUNK = /\/assets\/topic-[^/]+\.js$/;

test("load only the selected topic, including after the service worker installs", async ({
  context,
  coverage,
  page,
}) => {
  const topicRequests = new Set<string>();
  context.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (TOPIC_CHUNK.test(pathname)) topicRequests.add(pathname);
  });

  await page.goto("./");
  await page.waitForFunction(() =>
    navigator.serviceWorker.controller?.scriptURL.endsWith("/flashcards/sw.js"),
  );
  expect([...topicRequests]).toEqual([]);

  const topic = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: css.title, exact: true }),
  });
  await topic.getByRole("link", { name: "Learn" }).click();
  await expect(page.getByRole("article")).toBeVisible();
  expect([...topicRequests]).toEqual([expect.stringMatching(/\/topic-css-/)]);
  await coverage.checkpoint();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("article")).toBeVisible();
});

test("open an existing hash link at its prerendered URL", async ({ page }) => {
  await page.goto("#/css/learn");
  await expect(page).toHaveURL(/\/flashcards\/css\/learn\/$/);
  await expect(page.getByRole("article")).toBeVisible();
});

test("read a topic's questions, explanations, and code examples", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
  const topic = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: css.title, exact: true }),
  });
  await expect(topic.getByText(`${css.cards.length} cards`)).toBeVisible();
  await topic.getByRole("link", { name: "Learn" }).click();

  await expect(page).toHaveTitle("Learn CSS | Flash Cards");
  const lesson = page.getByRole("article");
  await expect(lesson.getByRole("heading", { level: 2 })).toHaveText([
    "How does the CSS cascade decide which declaration wins when several rules set the same property on an element?",
    "What is the difference between display: none, visibility: hidden, and opacity: 0 in CSS?",
    "What is a stacking context in CSS, and why can an element with z-index: 9999 still appear behind an element with z-index: 2?",
  ]);
  await expect(
    lesson.getByText(/The cascade compares competing declarations/),
  ).toBeVisible();
  await expect(
    lesson
      .locator("p code")
      .filter({ hasText: /^!important$/ })
      .first(),
  ).toBeVisible();
  await expect(
    lesson.locator("pre").filter({ hasText: '<button id="buy"' }),
  ).toBeVisible();
});

test("switch between learning and quiz modes and revisit them through browser history", async ({
  page,
  coverage,
}) => {
  await page.goto("css/learn/");
  const navigation = page.getByRole("navigation");
  const learnLink = navigation.getByRole("link", { name: "Learn" });
  const quizLink = navigation.getByRole("link", { name: "Quiz" });
  await expect(learnLink).toHaveAttribute("aria-current", "page");

  await quizLink.click();
  const progress = page.getByText(
    `${css.cards.length} of ${css.cards.length} cards left`,
  );
  await expect(quizLink).toHaveAttribute("aria-current", "page");
  await expect(page).toHaveTitle("CSS quiz | Flash Cards");
  await expect(progress).toBeVisible();
  await coverage.checkpoint();
  await page.reload();
  await expect(progress).toBeVisible();

  await page.goBack();
  await expect(page.getByRole("article")).toBeVisible();
  await expect(learnLink).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(progress).toBeVisible();
  await page.getByRole("link", { name: "Flash Cards" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
});

test("recover from an invalid link by returning to the topic list", async ({
  page,
}) => {
  for (const route of ["missing/learn/", "react/missing/", "react/"]) {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page).toHaveTitle("Page not found | Flash Cards");
    await page.getByRole("link", { name: "Back to topics" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Flash Cards",
    );
  }
});

test("the lesson and its code examples follow the system color scheme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("css/learn/");
  const body = page.locator("body");
  const example = page.getByRole("article").locator("pre").first();
  await expect(example).toBeVisible();
  const lightPage = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  const lightCode = await example.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body).not.toHaveCSS("background-color", lightPage);
  await expect(example).not.toHaveCSS("background-color", lightCode);
  await expect(example).toBeVisible();
});
