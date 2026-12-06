export const TITLE = "Flash Cards";
export const LEARN_LABEL = "Learn";
export const QUIZ_LABEL = "Quiz";

export function formatCardCount(cardCount: number) {
  return cardCount === 1 ? "1 card" : `${cardCount} cards`;
}
