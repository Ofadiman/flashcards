import { createFileRoute } from "@tanstack/react-router";
import { LearningPage } from "@/components/LearningPage/LearningPage";
import { formatPageTitle } from "@/components/LearningPage/LearningPage.i18n";

export const Route = createFileRoute("/$topic/learn")({
  component: LearningRoute,
  head: ({ match }) => ({
    meta: [{ title: formatPageTitle(match.context.topic.title) }],
  }),
});

function LearningRoute() {
  const { topic } = Route.useRouteContext();
  return <LearningPage topic={topic} />;
}
