import { createFileRoute } from "@tanstack/react-router";
import { LearningPage } from "@/components/LearningPage/LearningPage";

export const Route = createFileRoute("/$topic/learn")({
  component: LearningRoute,
});

function LearningRoute() {
  const { topic } = Route.useRouteContext();
  return <LearningPage topic={topic} />;
}
