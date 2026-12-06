export const START_AGAIN_LABEL = "Start again";
export const BACK_TO_LEARNING_LABEL = "Back to learning";

export function formatQuizProgress(remainingCount: number, cardCount: number) {
  return `${remainingCount} of ${cardCount} cards left`;
}

export function formatQuizCompletion(cardCount: number) {
  return `You went through all ${cardCount === 1 ? "1 card" : `${cardCount} cards`}.`;
}
