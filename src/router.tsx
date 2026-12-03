import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  notFound,
  Outlet,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { Answer, Question } from "./components/flash-card";
import { proseClassName } from "./lib/prose";
import { getTopic, topics } from "./lib/topics";

const Quiz = lazy(() =>
  import("./components/quiz").then(({ Quiz }) => ({ default: Quiz })),
);

function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

function NotFound() {
  usePageTitle("Page not found | Flash Cards");
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-6 inline-block underline">
        Back to topics
      </Link>
    </main>
  );
}

const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFound,
});
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});
const topicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "$topic",
  beforeLoad: ({ params }) => {
    const topic = getTopic(params.topic);
    if (!topic) throw notFound({ routeId: rootRoute.id });
    return { topic };
  },
  component: TopicLayout,
});
const topicIndexRoute = createRoute({
  getParentRoute: () => topicRoute,
  path: "/",
  beforeLoad: () => {
    throw notFound({ routeId: rootRoute.id });
  },
});
const learnRoute = createRoute({
  getParentRoute: () => topicRoute,
  path: "learn",
  component: LearningPage,
});
const quizRoute = createRoute({
  getParentRoute: () => topicRoute,
  path: "quiz",
  component: QuizPage,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([
    homeRoute,
    topicRoute.addChildren([topicIndexRoute, learnRoute, quizRoute]),
  ]),
  history: createHashHistory(),
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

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

const navClassName =
  "rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background dark:border-zinc-700 dark:hover:bg-zinc-900";

function TopicLayout() {
  const { topic } = topicRoute.useRouteContext();
  return (
    <>
      <header className="sticky top-3 z-10 mt-3 w-full px-3">
        <div className="flex h-14 items-center justify-between gap-4 rounded-2xl border border-black/5 bg-white/40 px-5 shadow-lg shadow-black/5 backdrop-blur-md backdrop-saturate-150 dark:border-white/10 dark:bg-white/5 dark:shadow-black/40">
          <Link to="/" className="text-sm font-medium hover:underline">
            Flash Cards
          </Link>
          <nav className="flex gap-2 text-sm">
            <Link
              to="/$topic/learn"
              params={{ topic: topic.slug }}
              className={navClassName}
              activeProps={{ "aria-current": "page" }}
            >
              Learn
            </Link>
            <Link
              to="/$topic/quiz"
              params={{ topic: topic.slug }}
              className={navClassName}
              activeProps={{ "aria-current": "page" }}
            >
              Quiz
            </Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-10">
        <h1 className="mb-8 text-3xl font-semibold">{topic.title}</h1>
        <main>
          <Outlet />
        </main>
      </div>
    </>
  );
}

function LearningPage() {
  const { topic } = learnRoute.useRouteContext();
  usePageTitle(`Learn ${topic.title} | Flash Cards`);
  return (
    <article className={proseClassName}>
      {topic.cards.map((card, index) => (
        <section key={index}>
          <Question card={card} />
          <Answer card={card} />
        </section>
      ))}
    </article>
  );
}

function QuizPage() {
  const { topic } = quizRoute.useRouteContext();
  usePageTitle(`${topic.title} quiz | Flash Cards`);
  return (
    <Suspense fallback={<p className="text-zinc-500">Shuffling cards…</p>}>
      <Quiz key={topic.slug} cards={topic.cards} topicSlug={topic.slug} />
    </Suspense>
  );
}
