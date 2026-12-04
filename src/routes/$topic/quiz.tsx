import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { usePageTitle } from "../../lib/use-page-title";

const Quiz = lazy(() =>
  import("../../components/quiz").then(({ Quiz }) => ({ default: Quiz })),
);

export const Route = createFileRoute("/$topic/quiz")({ component: QuizPage });

function QuizPage() {
  const { topic } = Route.useRouteContext();
  usePageTitle(`${topic.title} quiz | Flash Cards`);
  return (
    <Suspense fallback={<p className="text-zinc-500">Shuffling cards…</p>}>
      <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />
    </Suspense>
  );
}
