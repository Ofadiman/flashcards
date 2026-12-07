import { Link, Outlet } from "@tanstack/react-router";
import { NAV_CLASS_NAME } from "./TopicLayout.constants";
import { HOME_LABEL, LEARN_LABEL, QUIZ_LABEL } from "./TopicLayout.i18n";
import type { TopicLayoutProps } from "./TopicLayout.types";

export function TopicLayout({ topic }: TopicLayoutProps) {
  return (
    <>
      <header className="sticky top-3 z-10 mt-3 w-full px-3">
        <div className="flex h-14 items-center justify-between gap-4 rounded-2xl border border-black/5 bg-white/40 px-5 shadow-lg shadow-black/5 backdrop-blur-md backdrop-saturate-150 dark:border-white/10 dark:bg-white/5 dark:shadow-black/40">
          <Link to="/" className="text-sm font-medium hover:underline">
            {HOME_LABEL}
          </Link>
          <nav className="flex gap-2 text-sm">
            <Link
              to="/$topic/learn/"
              params={{ topic: topic.slug }}
              className={NAV_CLASS_NAME}
              activeProps={{ "aria-current": "page" }}
            >
              {LEARN_LABEL}
            </Link>
            <Link
              to="/$topic/quiz/"
              params={{ topic: topic.slug }}
              className={NAV_CLASS_NAME}
              activeProps={{ "aria-current": "page" }}
            >
              {QUIZ_LABEL}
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
