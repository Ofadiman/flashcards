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
    <div className="mx-auto w-full max-w-3xl px-6 py-10">
      <header className="mb-10">
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          Flash Cards
        </Link>
        <Suspense fallback={<div className="h-10" />}>
          <TopicHeader params={params} />
        </Suspense>
      </header>
      <main>{children}</main>
    </div>
  );
}

async function TopicHeader({
  params,
}: {
  params: LayoutProps<"/[topic]">["params"];
}) {
  const topic = getTopic((await params).topic) ?? notFound();

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-3xl font-semibold">{topic.title}</h1>
      <nav className="flex gap-2 text-sm">
        <NavLink href={`/${topic.slug}/learn`}>Learn</NavLink>
        <NavLink href={`/${topic.slug}/quiz`}>Quiz</NavLink>
      </nav>
    </div>
  );
}
