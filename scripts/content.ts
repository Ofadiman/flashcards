import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv, type SchemaObject } from "ajv";
import { compile, type JSONSchema } from "json-schema-to-typescript";
import type { Topic } from "../src/generated/topic.d.ts";

export const PROJECT_DIRECTORY = fileURLToPath(new URL("../", import.meta.url));
export const CONTENT_DIRECTORY = path.join(PROJECT_DIRECTORY, "content");
export const SCHEMA_PATH = path.join(
  PROJECT_DIRECTORY,
  "schemas/topic.schema.json",
);
const TYPES_PATH = path.join(PROJECT_DIRECTORY, "src/generated/topic.d.ts");

export async function readSchema() {
  return JSON.parse(await readFile(SCHEMA_PATH, "utf8")) as JSONSchema;
}

export async function loadTopics(
  directory = CONTENT_DIRECTORY,
): Promise<Topic[]> {
  const ajv = new Ajv({ allErrors: true });
  const validate = ajv.compile<Topic>((await readSchema()) as SchemaObject);
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".json"))
    .sort();
  if (files.length === 0)
    throw new Error(`${directory} must contain at least one topic JSON file.`);
  return Promise.all(
    files.map(async (file) => {
      const topic: unknown = JSON.parse(
        await readFile(path.join(directory, file), "utf8"),
      );
      if (!validate(topic))
        throw new Error(
          `${file}: ${ajv.errorsText(validate.errors, { separator: "\n" })}`,
        );
      if (topic.slug !== path.basename(file, ".json"))
        throw new Error(`${file}: slug must match the filename.`);
      return topic;
    }),
  );
}

export async function generateTypes(write = false) {
  const source = await compile(await readSchema(), "Topic", {
    additionalProperties: false,
    unreachableDefinitions: true,
    ignoreMinAndMaxItems: true,
    style: {
      singleQuote: false,
      tabWidth: 2,
      semi: true,
      trailingComma: "all",
      printWidth: 80,
    },
  });
  const existing = await readFile(TYPES_PATH, "utf8").catch(() => "");
  if (source !== existing) {
    if (!write)
      throw new Error("Schema types are stale. Run pnpm content:generate.");
    await mkdir(path.dirname(TYPES_PATH), { recursive: true });
    await writeFile(TYPES_PATH, source);
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await generateTypes(process.argv.includes("--write"));
  const topics = await loadTopics();
  console.log(
    `Validated ${topics.length} topics and ${topics.reduce((count, topic) => count + topic.cards.length, 0)} cards.`,
  );
}
