import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { PROSE_CLASS_NAME } from "@/lib/prose";
import {
  CARD_VARIANTS,
  SWIPE_THRESHOLD,
  SWIPE_VELOCITY_WEIGHT,
} from "./Quiz.constants";
import { useQuiz } from "./Quiz.hooks";
import {
  BACK_TO_LEARNING_LABEL,
  formatQuizCompletion,
  formatQuizProgress,
  START_AGAIN_LABEL,
} from "./Quiz.i18n";
import type { QuizProps } from "./Quiz.types";

export function Quiz({ cards, topicSlug }: QuizProps) {
  const {
    currentCard,
    remainingCount,
    isAnswerVisible,
    exitDirection,
    step,
    toggleAnswer,
    swipe,
    restart,
  } = useQuiz(cards);
  const wasDraggedRef = useRef(false);

  const hotkeyOptions = {
    enabled: currentCard !== undefined,
    preventDefault: true,
  };

  useHotkeys("left", () => swipe("left"), hotkeyOptions);
  useHotkeys("right", () => swipe("right"), hotkeyOptions);
  useHotkeys(["enter", "space"], toggleAnswer, {
    ...hotkeyOptions,
    ignoreEventWhen: (event) =>
      event.target instanceof Element &&
      event.target.closest("a, button") !== null,
  });

  // The content plugin renders card Markdown with raw HTML disabled.
  return (
    <MotionConfig reducedMotion="user">
      <p className="text-sm text-zinc-500">
        {formatQuizProgress(remainingCount, cards.length)}
      </p>
      <div className="relative mt-4">
        <AnimatePresence mode="popLayout" custom={exitDirection}>
          {currentCard ? (
            <motion.div
              key={step}
              custom={exitDirection}
              variants={CARD_VARIANTS}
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
                  offset.x + velocity.x * SWIPE_VELOCITY_WEIGHT;

                if (projectedOffset < -SWIPE_THRESHOLD) {
                  swipe("left");
                } else if (projectedOffset > SWIPE_THRESHOLD) {
                  swipe("right");
                }
              }}
              onClick={() => {
                if (!wasDraggedRef.current) {
                  toggleAnswer();
                }
              }}
              className="cursor-grab rounded-2xl border border-zinc-200 bg-background p-6 shadow-sm active:cursor-grabbing dark:border-zinc-800"
            >
              <div
                className={`${PROSE_CLASS_NAME} prose-h2:mt-0 [&_pre]:break-words [&_pre]:whitespace-pre-wrap`}
              >
                {isAnswerVisible ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: currentCard.answer }}
                  />
                ) : (
                  <h2
                    dangerouslySetInnerHTML={{ __html: currentCard.question }}
                  />
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              variants={CARD_VARIANTS}
              initial="enter"
              animate="center"
              className="rounded-2xl border border-zinc-200 p-6 text-center dark:border-zinc-800"
            >
              <p>{formatQuizCompletion(cards.length)}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
                <button
                  type="button"
                  onClick={restart}
                  className="rounded-full bg-foreground px-4 py-2 text-background hover:opacity-80"
                >
                  {START_AGAIN_LABEL}
                </button>
                <Link
                  to="/$topic/learn"
                  params={{ topic: topicSlug }}
                  className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  {BACK_TO_LEARNING_LABEL}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
