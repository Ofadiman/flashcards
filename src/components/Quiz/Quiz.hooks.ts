import { useState } from "react";
import { shuffle } from "@/lib/shuffle";
import type { QuizProps, SwipeDirection } from "./Quiz.types";

export function useQuiz(cards: QuizProps["cards"]) {
  const [queue, setQueue] = useState(() =>
    shuffle(cards.map((_card, index) => index)),
  );
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [exitDirection, setExitDirection] = useState<SwipeDirection>("right");
  const [step, setStep] = useState(0);

  const currentIndex = queue[0];
  const currentCard =
    currentIndex === undefined ? undefined : cards[currentIndex];

  function toggleAnswer() {
    setIsAnswerVisible((visible) => !visible);
  }

  function swipe(direction: SwipeDirection) {
    setExitDirection(direction);
    setQueue(([first, ...rest]) =>
      direction === "left" && first !== undefined ? [...rest, first] : rest,
    );
    setIsAnswerVisible(false);
    setStep((previous) => previous + 1);
  }

  function restart() {
    setQueue(shuffle(cards.map((_card, index) => index)));
    setIsAnswerVisible(false);
    setStep((previous) => previous + 1);
  }

  return {
    currentCard,
    remainingCount: queue.length,
    isAnswerVisible,
    exitDirection,
    step,
    toggleAnswer,
    swipe,
    restart,
  };
}
