import { createFileRoute } from "@tanstack/react-router";
import { Quiz } from "../../components/quiz";
import { usePageTitle } from "../../lib/use-page-title";

export const Route = createFileRoute("/$topic/quiz")({ component: QuizPage });

function QuizPage() {
  const { topic } = Route.useRouteContext();
  usePageTitle(`${topic.title} quiz | Flash Cards`);
  return <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />;
}
