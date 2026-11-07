import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { renderFlashCards } from "@/lib/markdown";
import { getTopic } from "@/lib/topics";
import { Quiz } from "./quiz";

export async function generateMetadata({
  params,
}: PageProps<"/[topic]/quiz">): Promise<Metadata> {
  const topic = getTopic((await params).topic) ?? notFound();

  return { title: `${topic.title} quiz` };
}

export default function QuizPage({ params }: PageProps<"/[topic]/quiz">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Shuffling cards…</p>}>
      <QuizCards params={params} />
    </Suspense>
  );
}

async function QuizCards({
  params,
}: {
  params: PageProps<"/[topic]/quiz">["params"];
}) {
  const topic = getTopic((await params).topic) ?? notFound();
  const cards = await renderFlashCards(topic.cards);

  return <Quiz cards={cards} learningHref={`/${topic.slug}/learn`} />;
}
