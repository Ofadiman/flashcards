import { createFileRoute } from "@tanstack/react-router";
import { PROSE_CLASS_NAME } from "@/lib/prose";

export const Route = createFileRoute("/$topic/learn")({
  component: LearningRoute,
  head: ({ match }) => ({
    meta: [{ title: `Learn ${match.context.topic.title} | Flash Cards` }],
  }),
});

function LearningRoute() {
  const { topic } = Route.useRouteContext();
  // The content plugin renders card Markdown with raw HTML disabled.
  return (
    <article className={PROSE_CLASS_NAME}>
      {topic.cards.map(({ question, answer }, index) => (
        <section key={index}>
          <h2 dangerouslySetInnerHTML={{ __html: question }} />
          <div dangerouslySetInnerHTML={{ __html: answer }} />
        </section>
      ))}
    </article>
  );
}
