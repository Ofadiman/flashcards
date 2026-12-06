import { createFileRoute } from "@tanstack/react-router";
import { QuizPage } from "@/components/QuizPage/QuizPage";

export const Route = createFileRoute("/$topic/quiz")({ component: QuizRoute });

function QuizRoute() {
  const { topic } = Route.useRouteContext();
  return <QuizPage topic={topic} />;
}
