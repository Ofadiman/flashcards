import { createFileRoute, Link } from "@tanstack/react-router";
import { topics } from "../lib/topics";
import { usePageTitle } from "../lib/use-page-title";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  usePageTitle("Flash Cards");
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Flash Cards</h1>
      <ul className="mt-10 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {topics.map((topic) => (
          <li
            key={topic.slug}
            className="flex flex-wrap items-center justify-between gap-4 py-5"
          >
            <div>
              <h2 className="text-lg font-medium">{topic.title}</h2>
              <p className="text-sm text-zinc-500">
                {topic.cards.length === 1
                  ? "1 card"
                  : `${topic.cards.length} cards`}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <Link
                to="/$topic/learn"
                params={{ topic: topic.slug }}
                className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                Learn
              </Link>
              <Link
                to="/$topic/quiz"
                params={{ topic: topic.slug }}
                className="rounded-full bg-foreground px-4 py-2 text-background hover:opacity-80"
              >
                Quiz
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
