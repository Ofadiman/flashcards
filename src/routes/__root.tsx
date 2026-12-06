import { createRootRoute, HeadContent, Outlet } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound/NotFound";

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <>
      <HeadContent />
      <Outlet />
    </>
  );
}
