import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { contentDirectory, generateTypes, loadTopics } from "./content.ts";

const original = JSON.parse(
  await readFile(path.join(contentDirectory, "css.json"), "utf8"),
);

test("all authored topics validate and schema-derived types are current", async () => {
  const topics = await loadTopics();
  assert.ok(topics.length > 0);
  assert.ok(topics.every((topic) => topic.cards.length > 0));
  await generateTypes();
});

test("invalid content fails validation before it can enter the app", async (t) => {
  const cases: [string, (topic: typeof original) => void][] = [
    [
      "empty title",
      (topic) => {
        topic.title = "   ";
      },
    ],
    [
      "invalid slug",
      (topic) => {
        topic.slug = "../css";
      },
    ],
    [
      "filename mismatch",
      (topic) => {
        topic.slug = "another-topic";
      },
    ],
    [
      "no cards",
      (topic) => {
        topic.cards = [];
      },
    ],
    [
      "no question",
      (topic) => {
        topic.cards[0].question = [];
      },
    ],
    [
      "no answer",
      (topic) => {
        topic.cards[0].answer = [];
      },
    ],
    [
      "unknown content node",
      (topic) => {
        topic.cards[0].answer = [
          { type: "rawHtml", value: "<script>alert(1)</script>" },
        ];
      },
    ],
    [
      "unknown language",
      (topic) => {
        topic.cards[0].answer = [
          { type: "code", language: "not-a-language", value: "test" },
        ];
      },
    ],
    [
      "empty paragraph",
      (topic) => {
        topic.cards[0].answer = [{ type: "paragraph", children: [] }];
      },
    ],
    [
      "unexpected property",
      (topic) => {
        topic.cards[0].unexpected = true;
      },
    ],
  ];
  for (const [name, mutate] of cases)
    await t.test(name, async () => {
      const directory = await mkdtemp(
        path.join(tmpdir(), "flashcards-content-"),
      );
      try {
        const topic = structuredClone(original);
        mutate(topic);
        await writeFile(
          path.join(directory, "css.json"),
          JSON.stringify(topic),
        );
        await assert.rejects(loadTopics(directory), /css\.json:/);
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    });
});

test("an empty content directory fails rather than publishing an empty app", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "flashcards-content-"));
  try {
    await assert.rejects(loadTopics(directory), /at least one topic/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
