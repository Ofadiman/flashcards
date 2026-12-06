import { Link } from "@tanstack/react-router";
import { usePageTitle } from "@/lib/use-page-title";
import { BACK_TO_TOPICS_LABEL, HEADING, PAGE_TITLE } from "./NotFound.i18n";

export function NotFound() {
  usePageTitle(PAGE_TITLE);
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">{HEADING}</h1>
      <Link to="/" className="mt-6 inline-block underline">
        {BACK_TO_TOPICS_LABEL}
      </Link>
    </main>
  );
}
