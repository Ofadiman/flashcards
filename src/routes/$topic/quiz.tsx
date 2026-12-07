import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Quiz } from "@/components/Quiz/Quiz";

export const Route = createFileRoute("/$topic/quiz")({
  component: QuizRoute,
  head: ({ match }) => ({
    meta: [{ title: `${match.context.topic.title} quiz | Flash Cards` }],
  }),
});

function QuizRoute() {
  const { topic } = Route.useRouteContext();
  return (
    <ClientOnly>
      <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />
    </ClientOnly>
  );
}
