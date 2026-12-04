import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Each update test gets its own origin and worker version without changing dist/.
export async function startPwaServer() {
  const directory = fileURLToPath(new URL("../../dist/", import.meta.url));
  const base = "/flashcards/";
  const mimeTypes: Record<string, string> = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".webmanifest": "application/manifest+json",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
  };
  let version = 1;
  const server = createServer(async (request, response) => {
    try {
      const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
      if (!pathname.startsWith(base)) {
        response.writeHead(404).end();
        return;
      }
      const relative =
        decodeURIComponent(pathname.slice(base.length)) || "index.html";
      const file = path.resolve(directory, relative);
      if (!file.startsWith(directory)) {
        response.writeHead(404).end();
        return;
      }
      let body = await readFile(file);
      if (relative === "sw.js")
        body = Buffer.from(
          `${body.toString()}\n// Test worker version ${version}\n`,
        );
      response.writeHead(200, {
        "Content-Type":
          mimeTypes[path.extname(file)] ?? "application/octet-stream",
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
    url: `http://127.0.0.1:${address.port}${base}`,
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
