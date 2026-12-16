import assert from "node:assert/strict";
import { test } from "node:test";

test("a database that cannot be read keeps the assistant off, whatever the environment says", async () => {
  // Nothing listens on port 1: every query fails at once.
  process.env.DATABASE_URL = "postgres://nobody:nothing@127.0.0.1:1/none";
  process.env.AI_MODEL = "gpt-test";
  process.env.AI_API_KEY = "sk-test-key-not-real";
  const { platform } = await import("./platform");
  const { db } = await import("./db");
  const settings = await platform();
  assert.equal(settings.ai.enabled, false);
  assert.equal(settings.ai.model, "");
  await db.$client.end();
});
