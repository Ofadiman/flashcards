import { expect, type Locator, type Page } from "@playwright/test";
import css from "../../content/css.ts";
import { test } from "../helpers/coverage";

const CARD_COUNT = css.cards.length;
const EXPECTED_ANSWERS = [
  {
    question: "How does the CSS cascade",
    answer: "The cascade compares competing declarations",
  },
  {
    question: "What is the difference between display: none",
    answer: "All three hide an element",
  },
  {
    question: "What is a stacking context",
    answer: "A stacking context is a group of elements",
  },
] as const;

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
  const expectedAnswer = EXPECTED_ANSWERS.find(({ question }) =>
    firstQuestion.startsWith(question),
  )?.answer;
  if (!expectedAnswer)
    throw new Error(`Unexpected quiz question: ${firstQuestion}`);
  const answer = quiz.getByText(expectedAnswer);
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
