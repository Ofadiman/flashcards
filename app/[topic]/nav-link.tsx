"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const isCurrent = usePathname() === href;

  return (
    <Link
      href={href}
      prefetch
      aria-current={isCurrent ? "page" : undefined}
      className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background dark:border-zinc-700 dark:hover:bg-zinc-900"
    >
      {children}
    </Link>
  );
}
