import {
  createFileRoute,
  Link,
  notFound,
  Outlet,
  rootRouteId,
} from "@tanstack/react-router";
import { getTopic } from "../../lib/topics";

export const Route = createFileRoute("/$topic")({
  beforeLoad: ({ params }) => {
    const topic = getTopic(params.topic);
    if (!topic) throw notFound({ routeId: rootRouteId });
    return { topic };
  },
  component: TopicLayout,
});

const navClassName =
  "rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background dark:border-zinc-700 dark:hover:bg-zinc-900";

function TopicLayout() {
  const { topic } = Route.useRouteContext();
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
