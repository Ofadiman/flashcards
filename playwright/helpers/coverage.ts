import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test as base, type Page } from "@playwright/test";
import { addCoverageReport, type V8CoverageEntry } from "monocart-reporter";

const ASSET_DIRECTORY = fileURLToPath(
  new URL("../../dist/client/assets/", import.meta.url),
);
const SOURCE_MAP_SUFFIX = ".js.map" as const;
const ROUTE_CHUNK_QUERY = /\?tsr-(split|shared)=.*/;

type BrowserCoverage = Awaited<ReturnType<Page["coverage"]["stopJSCoverage"]>>;
type ScriptCoverage = Pick<BrowserCoverage[number], "url" | "functions">;
type CoverageSession = { checkpoint(): Promise<void> };

async function addSourceMaps(scripts: ScriptCoverage[]) {
  const byFilename = Map.groupBy(scripts, ({ url }) =>
    path.posix.basename(new URL(url).pathname),
  );
  const maps = (await readdir(ASSET_DIRECTORY)).filter((file) =>
    file.endsWith(SOURCE_MAP_SUFFIX),
  );

  const entries = await Promise.all(
    maps.map(async (mapFile): Promise<V8CoverageEntry[]> => {
      const filename = path.basename(mapFile, ".map");
      const bundlePath = path.join(ASSET_DIRECTORY, filename);
      const [source, map] = await Promise.all([
        readFile(bundlePath, "utf8"),
        readFile(path.join(ASSET_DIRECTORY, mapFile), "utf8"),
      ]);
      const sourceMap = JSON.parse(map) as { sources: string[] };
      sourceMap.sources = sourceMap.sources.map((file) =>
        file.replace(ROUTE_CHUNK_QUERY, ""),
      );

      const bundle = { url: pathToFileURL(bundlePath).href, source, sourceMap };
      const coverage = byFilename.get(filename);
      return coverage
        ? coverage.map(({ functions }) => ({ ...bundle, functions }))
        : [{ ...bundle, empty: true }];
    }),
  );

  return entries.flat();
}

export const test = base.extend<{ coverage: CoverageSession }>({
  coverage: [
    async ({ page, baseURL }, use, testInfo) => {
      const scripts: ScriptCoverage[] = [];

      async function collect() {
        for (const { url, functions } of await page.coverage.stopJSCoverage()) {
          if (baseURL && url.startsWith(baseURL))
            scripts.push({ url, functions });
        }
      }

      await page.coverage.startJSCoverage();
      await use({
        async checkpoint() {
          // Save the current document before a reload can discard its counters.
          await collect();
          await page.coverage.startJSCoverage();
        },
      });
      await collect();

      if (scripts.length) {
        await addCoverageReport(await addSourceMaps(scripts), testInfo);
      }
    },
    { auto: true },
  ],
});
