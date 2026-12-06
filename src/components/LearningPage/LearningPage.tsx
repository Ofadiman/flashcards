import { Answer } from "@/components/Answer/Answer";
import { Question } from "@/components/Question/Question";
import { proseClassName } from "@/lib/prose";
import { usePageTitle } from "@/lib/use-page-title";
import { formatPageTitle } from "./LearningPage.i18n";
import type { LearningPageProps } from "./LearningPage.types";

export function LearningPage({ topic }: LearningPageProps) {
  usePageTitle(formatPageTitle(topic.title));
  return (
    <article className={proseClassName}>
      {topic.cards.map((card, index) => (
        <section key={index}>
          <Question card={card} />
          <Answer card={card} />
        </section>
      ))}
    </article>
  );
}
