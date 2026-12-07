import "@fontsource-variable/roboto-mono";
import {
  ClientOnly,
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { NotFound } from "@/components/NotFound/NotFound";
import { PwaUpdate } from "@/components/PwaUpdate/PwaUpdate";
import "@/styles.css";

const BASE_URL = import.meta.env.BASE_URL;
const DESCRIPTION =
  "Learn topics from question and answer flash cards, or quiz yourself on them in random order." as const;
const LEGACY_TOPIC_ROUTE = /^#\/([a-z0-9-]+\/(?:learn|quiz))\/?([?#].*)?$/;
const REDIRECT_LEGACY_ROUTE = `
  const legacyRoute = ${LEGACY_TOPIC_ROUTE}.exec(location.hash);
  if (legacyRoute) location.replace(${JSON.stringify(BASE_URL)} + legacyRoute[1] + "/" + (legacyRoute[2] ?? ""));
` as const;

export const Route = createRootRoute({
  component: Outlet,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#171717" },
      { name: "description", content: DESCRIPTION },
    ],
    links: [
      { rel: "icon", href: `${BASE_URL}favicon.ico` },
      {
        rel: "apple-touch-icon",
        href: `${BASE_URL}icons/apple-touch-icon.png`,
      },
      ...(import.meta.env.PROD
        ? [{ rel: "manifest", href: `${BASE_URL}manifest.webmanifest` }]
        : []),
    ],
  }),
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <HeadContent />
        <script>{REDIRECT_LEGACY_ROUTE}</script>
      </head>
      <body className="flex min-h-screen flex-col">
        {children}
        <ClientOnly>
          <PwaUpdate />
        </ClientOnly>
        <Scripts />
      </body>
    </html>
  );
}
