import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { plugins } from "../content/registry";

test("every plugin has its icon (bun run icons)", () => {
  assert.deepEqual(plugins.filter((p) => !existsSync(`public/art/plugins/${p.id}.webp`) || !existsSync(`public/art/plugins/${p.id}-512.webp`)).map((p) => p.id), []);
});
