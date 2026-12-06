export const TITLE = "Flash Cards" as const;
export const LEARN_LABEL = "Learn" as const;
export const QUIZ_LABEL = "Quiz" as const;

export function formatCardCount(cardCount: number) {
  return cardCount === 1 ? "1 card" : `${cardCount} cards`;
}
