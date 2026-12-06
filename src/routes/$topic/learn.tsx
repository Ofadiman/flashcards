import { createFileRoute } from "@tanstack/react-router";
import { Answer } from "@/components/Answer/Answer";
import { Question } from "@/components/Question/Question";
import { PROSE_CLASS_NAME } from "@/lib/prose";

export const Route = createFileRoute("/$topic/learn")({
  component: LearningRoute,
  head: ({ match }) => ({
    meta: [{ title: `Learn ${match.context.topic.title} | Flash Cards` }],
  }),
});

function LearningRoute() {
  const { topic } = Route.useRouteContext();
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
