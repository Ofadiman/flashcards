import { createFileRoute } from "@tanstack/react-router";
import { Answer, Question } from "../../components/flash-card";
import { proseClassName } from "../../lib/prose";
import { usePageTitle } from "../../lib/use-page-title";

export const Route = createFileRoute("/$topic/learn")({
  component: LearningPage,
});

function LearningPage() {
  const { topic } = Route.useRouteContext();
  usePageTitle(`Learn ${topic.title} | Flash Cards`);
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
