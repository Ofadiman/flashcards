import { createFileRoute } from "@tanstack/react-router";
import { CardMarkdown } from "@/components/CardMarkdown/CardMarkdown";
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
      {topic.cards.map(({ question, answer }, index) => (
        <section key={index}>
          <h2>
            <CardMarkdown inline source={question} />
          </h2>
          <CardMarkdown source={answer} />
        </section>
      ))}
    </article>
  );
}
