import { Quiz } from "@/components/Quiz/Quiz";
import { usePageTitle } from "@/lib/use-page-title";
import { formatPageTitle } from "./QuizPage.i18n";
import type { QuizPageProps } from "./QuizPage.types";

export function QuizPage({ topic }: QuizPageProps) {
  usePageTitle(formatPageTitle(topic.title));
  return <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />;
}
