import path from "node:path";
import { z } from "zod";
import { TOPIC_SCHEMA } from "../schemas/topic.schema.ts";

const TOPIC_MODULES = import.meta.glob<unknown>("../content/*.ts", {
  eager: true,
  import: "default",
});
const TOPIC_PATHS = Object.keys(TOPIC_MODULES).sort();

if (TOPIC_PATHS.length === 0) {
  throw new Error("content must contain at least one topic TypeScript file.");
}

export const TOPICS = TOPIC_PATHS.map((topicPath) => {
  const file = path.basename(topicPath);
  const result = TOPIC_SCHEMA.safeParse(TOPIC_MODULES[topicPath]);
  if (!result.success) {
    throw new Error(`${file}:\n${z.prettifyError(result.error)}`);
  }
  if (result.data.slug !== path.basename(file, ".ts")) {
    throw new Error(`${file}: slug must match the filename.`);
  }
  return result.data;
});
