import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { renderFlashCards } from "@/lib/markdown";
import { proseClassName } from "@/lib/prose";
import { getTopic } from "@/lib/topics";

export async function generateMetadata({
  params,
}: PageProps<"/[topic]/learn">): Promise<Metadata> {
  const topic = getTopic((await params).topic) ?? notFound();

  return { title: `Learn ${topic.title}` };
}

export default function LearningPage({ params }: PageProps<"/[topic]/learn">) {
  return (
    <Suspense fallback={<p className="text-zinc-500">Loading cards…</p>}>
      <LearningCards params={params} />
    </Suspense>
  );
}

async function LearningCards({
  params,
}: {
  params: PageProps<"/[topic]/learn">["params"];
}) {
  const topic = getTopic((await params).topic) ?? notFound();
  const cards = await renderFlashCards(topic.cards);

  return (
    <article className={proseClassName}>
      {cards.map((card, index) => (
        <section key={index}>
          {card.question}
          {card.answer}
        </section>
      ))}
    </article>
  );
}
