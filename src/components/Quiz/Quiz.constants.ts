import type { Variants } from "motion/react";
import type { SwipeDirection } from "./Quiz.types";

export const SWIPE_THRESHOLD = 120;
export const SWIPE_VELOCITY_WEIGHT = 0.2;

export const CARD_VARIANTS: Variants = {
  enter: { opacity: 0, scale: 0.95 },
  center: { opacity: 1, scale: 1 },
  exit: (direction: SwipeDirection) => ({
    opacity: 0,
    x: direction === "left" ? -400 : 400,
    transition: { duration: 0.2 },
  }),
};
