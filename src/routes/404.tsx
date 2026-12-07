import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound/NotFound";

export const Route = createFileRoute("/404")({ component: NotFound });
