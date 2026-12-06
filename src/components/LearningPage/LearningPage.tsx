import { Answer } from "@/components/Answer/Answer";
import { Question } from "@/components/Question/Question";
import { PROSE_CLASS_NAME } from "@/lib/prose";
import type { LearningPageProps } from "./LearningPage.types";

export function LearningPage({ topic }: LearningPageProps) {
  return (
    <article className={PROSE_CLASS_NAME}>
      {topic.cards.map((card, index) => (
        <section key={index}>
          <Question card={card} />
          <Answer card={card} />
        </section>
      ))}
    </article>
  );
}
