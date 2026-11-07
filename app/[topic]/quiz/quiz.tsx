"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  type Variants,
} from "motion/react";
import Link from "next/link";
import { use, useRef, useState } from "react";
import { browser } from "react-dom";
import type { RenderedFlashCard } from "@/lib/markdown";
import { proseClassName } from "@/lib/prose";
import { shuffle } from "@/lib/shuffle";

type SwipeDirection = "left" | "right";

const swipeThreshold = 120;
const swipeVelocityWeight = 0.2;

const cardVariants: Variants = {
  enter: { opacity: 0, scale: 0.95 },
  center: { opacity: 1, scale: 1 },
  exit: (direction: SwipeDirection) => ({
    opacity: 0,
    x: direction === "left" ? -400 : 400,
    transition: { duration: 0.2 },
  }),
};

export function Quiz({
  cards,
  learningHref,
}: {
  cards: RenderedFlashCard[];
  learningHref: string;
}) {
  use(browser("Flash cards are shuffled in the browser."));

  const [queue, setQueue] = useState(() =>
    shuffle(cards.map((_card, index) => index)),
  );
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [exitDirection, setExitDirection] = useState<SwipeDirection>("right");
  const [step, setStep] = useState(0);
  const wasDraggedRef = useRef(false);

  const currentIndex = queue[0];
  const currentCard =
    currentIndex === undefined ? undefined : cards[currentIndex];

  function revealAnswer() {
    if (wasDraggedRef.current) {
      return;
    }

    setIsAnswerVisible(true);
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

  return (
    <MotionConfig reducedMotion="user">
      <p className="text-sm text-zinc-500">
        {queue.length} of {cards.length} cards left
      </p>
      <div className="relative mt-4">
        <AnimatePresence mode="popLayout" custom={exitDirection}>
          {currentCard ? (
            <motion.div
              key={step}
              custom={exitDirection}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              drag="x"
              dragSnapToOrigin
              onPointerDown={() => {
                wasDraggedRef.current = false;
              }}
              onDragStart={() => {
                wasDraggedRef.current = true;
              }}
              onDragEnd={(_event, { offset, velocity }) => {
                const projectedOffset =
                  offset.x + velocity.x * swipeVelocityWeight;

                if (projectedOffset < -swipeThreshold) {
                  swipe("left");
                } else if (projectedOffset > swipeThreshold) {
                  swipe("right");
                }
              }}
              onClick={revealAnswer}
              className="cursor-grab rounded-2xl border border-zinc-200 bg-background p-6 shadow-sm active:cursor-grabbing dark:border-zinc-800"
            >
              <div
                className={`${proseClassName} prose-h2:mt-0 [&_pre]:break-words [&_pre]:whitespace-pre-wrap`}
              >
                {currentCard.question}
                {isAnswerVisible ? (
                  currentCard.answer
                ) : (
                  <button
                    type="button"
                    className="mt-4 rounded-full border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
                  >
                    Show answer
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              variants={cardVariants}
              initial="enter"
              animate="center"
              className="rounded-2xl border border-zinc-200 p-6 text-center dark:border-zinc-800"
            >
              <p>
                You went through all{" "}
                {cards.length === 1 ? "1 card" : `${cards.length} cards`}.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
                <button
                  type="button"
                  onClick={restart}
                  className="rounded-full bg-foreground px-4 py-2 text-background hover:opacity-80"
                >
                  Start again
                </button>
                <Link
                  href={learningHref}
                  prefetch
                  className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  Back to learning
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {currentCard && (
        <div className="mt-6 flex justify-between gap-4 text-sm">
          <button
            type="button"
            onClick={() => swipe("left")}
            className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            <span aria-hidden="true">← </span>Later
          </button>
          <button
            type="button"
            onClick={() => swipe("right")}
            className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Got it<span aria-hidden="true"> →</span>
          </button>
        </div>
      )}
    </MotionConfig>
  );
}
