import { readFile, readdir } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST_DIRECTORY = fileURLToPath(new URL("../../dist/", import.meta.url));
const BASE_PATH = "/flashcards/" as const;
const MIME_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
} as const;

// Each test gets its own origin. Updates replace the whole asset graph in memory
// so old lazy imports really miss after Workbox removes the previous precache.
export async function startPwaServer() {
  const assets = await readdir(path.join(DIST_DIRECTORY, "assets"));
  let version = 1;
  const server = createServer(async (request, response) => {
    try {
      const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
      if (!pathname.startsWith(BASE_PATH)) {
        response.writeHead(404).end();
        return;
      }
      let relative =
        decodeURIComponent(pathname.slice(BASE_PATH.length)) || "index.html";
      if (version > 1 && relative.startsWith("assets/")) {
        const prefix = `assets/v${version}-`;
        if (!relative.startsWith(prefix)) {
          response.writeHead(404).end();
          return;
        }
        relative = `assets/${relative.slice(prefix.length)}`;
      }
      const file = path.resolve(DIST_DIRECTORY, relative);
      if (!file.startsWith(DIST_DIRECTORY)) {
        response.writeHead(404).end();
        return;
      }
      let body = await readFile(file);
      if (version > 1 && /\.(html|js|css)$/.test(relative)) {
        let source = body.toString();
        for (const asset of assets)
          source = source.replaceAll(asset, `v${version}-${asset}`);
        if (relative === "sw.js")
          source = source.replaceAll(
            /revision:"([^"]+)"/g,
            `revision:"$1-v${version}"`,
          );
        body = Buffer.from(source);
      }
      if (relative === "sw.js")
        body = Buffer.from(
          `${body.toString()}\n// Test worker version ${version}\n`,
        );
      response.writeHead(200, {
        "Content-Type":
          MIME_TYPES[path.extname(file)] ?? "application/octet-stream",
        "Cache-Control": "no-store",
      });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("PWA server did not start.");
  return {
    url: `http://127.0.0.1:${address.port}${BASE_PATH}`,
    update() {
      version += 1;
    },
    close() {
      server.closeAllConnections();
      return new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    },
  };
}
