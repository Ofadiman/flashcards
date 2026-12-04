import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { usePageTitle } from "../lib/use-page-title";

export const Route = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFound,
});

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
