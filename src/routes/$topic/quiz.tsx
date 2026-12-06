import { createFileRoute } from "@tanstack/react-router";
import { QuizPage } from "@/components/QuizPage/QuizPage";
import { formatPageTitle } from "@/components/QuizPage/QuizPage.i18n";

export const Route = createFileRoute("/$topic/quiz")({
  component: QuizRoute,
  head: ({ match }) => ({
    meta: [{ title: formatPageTitle(match.context.topic.title) }],
  }),
});

function QuizRoute() {
  const { topic } = Route.useRouteContext();
  return <QuizPage topic={topic} />;
}
