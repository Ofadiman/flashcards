import "@fontsource-variable/roboto-mono";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import { PwaUpdate } from "./components/PwaUpdate/PwaUpdate";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing application root.");
createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
    <PwaUpdate />
  </StrictMode>,
);
