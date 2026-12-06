import { InlineContent } from "../InlineContent/InlineContent";
import type { QuestionProps } from "./Question.types";

export function Question({ card }: QuestionProps) {
  return (
    <h2>
      <InlineContent nodes={card.question} />
    </h2>
  );
}
