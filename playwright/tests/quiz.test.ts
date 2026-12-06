import { expect, type Locator, type Page } from "@playwright/test";
import css from "../../content/css.json" with { type: "json" };
import { test } from "../helpers/coverage";

const CARD_COUNT = css.cards.length;

async function dragCard(page: Page, question: Locator, distance: number) {
  const bounds = await question.boundingBox();
  if (!bounds) throw new Error("The quiz question is missing.");
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + distance, y, { steps: 12 });
  await page.mouse.up();
}

test("reveal an answer, revisit a skipped card, and finish and restart a quiz with the keyboard", async ({
  page,
}) => {
  await page.goto("#/css/quiz");
  const quiz = page.getByRole("main");
  const question = quiz.getByRole("heading", { level: 2 });
  const firstQuestion = await question.innerText();
  const firstCard = css.cards.find(
    ({ question }) =>
      question.map(({ value }) => value).join("") === firstQuestion,
  );
  const paragraph = firstCard?.answer.find(({ type }) => type === "paragraph");
  if (!paragraph?.children) throw new Error("The quiz answer is missing.");
  const answer = quiz.getByText(
    paragraph.children.map(({ value }) => value).join(""),
    { exact: true },
  );
  const fullProgress = quiz.getByText(
    `${CARD_COUNT} of ${CARD_COUNT} cards left`,
  );
  const completion = quiz.getByText(
    `You went through all ${CARD_COUNT} cards.`,
  );

  await question.click();
  await expect(answer).toBeVisible();
  await page.keyboard.press("Space");
  await expect(question).toHaveText(firstQuestion);
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();

  await page.keyboard.press("ArrowLeft");
  await expect(fullProgress).toBeVisible();
  await expect(question).toHaveCount(1);
  await expect(question).not.toHaveText(firstQuestion);
  for (let remaining = CARD_COUNT - 1; remaining > 0; remaining--) {
    await page.keyboard.press("ArrowRight");
    await expect(
      quiz.getByText(`${remaining} of ${CARD_COUNT} cards left`),
    ).toBeVisible();
  }
  await expect(question).toHaveText([firstQuestion]);
  await page.keyboard.press("ArrowRight");
  await expect(completion).toBeVisible();

  await quiz.getByRole("button", { name: "Start again" }).click();
  await expect(fullProgress).toBeVisible();
  for (let remaining = CARD_COUNT; remaining > 0; remaining--) {
    await page.keyboard.press("ArrowRight");
  }
  await expect(completion).toBeVisible();
  await quiz.getByRole("link", { name: "Back to learning" }).click();
  await expect(page.getByRole("article")).toBeVisible();
});

test("dragging left skips a card and dragging right marks a card as finished", async ({
  page,
}) => {
  await page.goto("#/css/quiz");
  const quiz = page.getByRole("main");
  const question = quiz.getByRole("heading", { level: 2 });
  const firstQuestion = await question.innerText();
  await dragCard(page, question, -220);
  await expect(
    quiz.getByText(`${CARD_COUNT} of ${CARD_COUNT} cards left`),
  ).toBeVisible();
  await expect(
    quiz.getByRole("heading", { name: firstQuestion, exact: true }),
  ).toBeHidden();

  const secondQuestion = await question.innerText();
  await dragCard(page, question, 220);
  await expect(
    quiz.getByText(`${CARD_COUNT - 1} of ${CARD_COUNT} cards left`),
  ).toBeVisible();
  await expect(
    quiz.getByRole("heading", { name: secondQuestion, exact: true }),
  ).toBeHidden();
  await expect(question).toHaveCount(1);
});
