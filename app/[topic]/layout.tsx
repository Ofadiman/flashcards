import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTopic, topics } from "@/lib/topics";
import { NavLink } from "./nav-link";

export function generateStaticParams() {
  return topics.map((topic) => ({ topic: topic.slug }));
}

export default function TopicLayout({
  children,
  params,
}: LayoutProps<"/[topic]">) {
  return (
    <>
      <header className="sticky top-3 z-10 mx-auto mt-3 w-full max-w-3xl px-3">
        <div className="flex h-14 items-center justify-between gap-4 rounded-2xl border border-black/5 bg-white/40 px-3 shadow-lg shadow-black/5 backdrop-blur-md backdrop-saturate-150 dark:border-white/10 dark:bg-white/5 dark:shadow-black/40">
          <Link href="/" className="text-sm font-medium hover:underline">
            Flash Cards
          </Link>
          <Suspense fallback={<div className="h-9" />}>
            <TopicNav params={params} />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-10">
        <Suspense fallback={<div className="mb-8 h-9" />}>
          <TopicTitle params={params} />
        </Suspense>
        <main>{children}</main>
      </div>
    </>
  );
}

async function TopicNav({
  params,
}: {
  params: LayoutProps<"/[topic]">["params"];
}) {
  const topic = getTopic((await params).topic) ?? notFound();

  return (
    <nav className="flex gap-2 text-sm">
      <NavLink href={`/${topic.slug}/learn`}>Learn</NavLink>
      <NavLink href={`/${topic.slug}/quiz`}>Quiz</NavLink>
    </nav>
  );
}

async function TopicTitle({
  params,
}: {
  params: LayoutProps<"/[topic]">["params"];
}) {
  const topic = getTopic((await params).topic) ?? notFound();

  return <h1 className="mb-8 text-3xl font-semibold">{topic.title}</h1>;
}
