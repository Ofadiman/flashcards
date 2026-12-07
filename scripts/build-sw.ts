import { resolveConfig } from "vite";
import type { VitePluginPWAAPI } from "vite-plugin-pwa";

const PWA_PLUGIN_NAME = "vite-plugin-pwa" as const;
const BUILD_MODE = "production" as const;

// Generate the service worker after Start writes the prerendered pages.
const config = await resolveConfig({}, "build", BUILD_MODE, BUILD_MODE);
const pwa = config.plugins.find(({ name }) => name === PWA_PLUGIN_NAME)?.api as
  VitePluginPWAAPI | undefined;
if (!pwa) throw new Error("Could not find the Vite PWA plugin.");
await pwa.generateSW();
