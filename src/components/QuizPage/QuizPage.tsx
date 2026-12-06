import { Quiz } from "@/components/Quiz/Quiz";
import type { QuizPageProps } from "./QuizPage.types";

export function QuizPage({ topic }: QuizPageProps) {
  return <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />;
}
