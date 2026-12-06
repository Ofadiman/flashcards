import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/Home/Home";
import { TITLE } from "@/components/Home/Home.i18n";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({ meta: [{ title: TITLE }] }),
});
