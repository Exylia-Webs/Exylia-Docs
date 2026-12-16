import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { sql } from "drizzle-orm";

/**
 * Against a throwaway database migrated by db/migrate.mjs (TEST_DATABASE_URL; skipped without it): the
 * counters and the settings save, whose correctness lives in SQL. It empties the usage and settings
 * tables first and last: never point it at a database with data worth keeping.
 */
const url = process.env.TEST_DATABASE_URL;

describe("database", { skip: !url && "TEST_DATABASE_URL not set" }, () => {
  let m: { db: typeof import("../db"); guard: typeof import("./guard"); platform: typeof import("../platform") };

  before(async () => {
    process.env.DATABASE_URL = url;
    m = { db: await import("../db"), guard: await import("./guard"), platform: await import("../platform") };
    await cleanup();
  });
  after(async () => {
    await cleanup();
    await m.db.db.$client.end();
  });

  async function cleanup() {
    const { db, assistantUsage, assistantUsageDay, platformSettings, adminAuditEvent } = m.db;
    await db.delete(assistantUsage);
    await db.delete(assistantUsageDay);
    await db.delete(platformSettings);
    await db.delete(adminAuditEvent);
  }

  test("the monthly cap adds up concurrent charges atomically, per month and per day", async () => {
    const { db } = m.db;
    const { chargeTokens, recordQuotaHit, usedTokens, usedToday } = m.guard;
    const now = new Date("2026-11-05T12:00:00Z");
    assert.equal(await usedTokens(db, "2026-11"), 0);
    await Promise.all(Array.from({ length: 20 }, (_, i) => (i % 2 ? chargeTokens(db, 700.2, now) : chargeTokens(db, 400, now))));
    assert.equal(await usedTokens(db, "2026-11"), 10 * 701 + 10 * 400);
    assert.equal(await usedToday(db, now), 10 * 701 + 10 * 400, "the day's row got the same");
    await chargeTokens(db, 0, now);
    assert.equal(await usedTokens(db, "2026-11"), 11_010, "nothing spent, nothing written");
    assert.equal(await usedTokens(db, "2026-12"), 0, "a new month starts at zero");
    await Promise.all([recordQuotaHit(db, now), recordQuotaHit(db, now), recordQuotaHit(db, now)]);
    const [row] = await db.select().from(m.db.assistantUsage);
    assert.equal(row?.quotaHits, 3);
    assert.equal(row?.calls, 20);
  });

  test("the first save of the settings on an empty table, then again, with its audit row", async () => {
    const { db, platformSettings, adminAuditEvent } = m.db;
    const { savePlatform } = m.platform;
    const { aiSchema } = await import("../platform-settings");
    const ai = aiSchema.parse({});
    const admin = { discordId: "100000000000000001", username: "tester", avatarUrl: null };
    const event = () => ({ action: "settings.ai", targetType: "settings", targetId: "ai", targetLabel: "ai", meta: { changed: ["model"] } });
    await savePlatform(() => ai, admin, () => event());
    await savePlatform((current) => ({ ...current, maxTokens: 900 }), admin, () => null);
    const rows = await db.select().from(platformSettings);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.id, "platform");
    assert.ok(rows[0]?.updatedAt instanceof Date);
    assert.equal(rows[0]?.updatedByName, "tester");
    const audits = await db.select().from(adminAuditEvent);
    assert.equal(audits.length, 1, "only the first save had a change to log");
    assert.match(audits[0]!.id, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    const [kinds] = await db.execute<{ data: string; meta: string }>(sql`SELECT (SELECT jsonb_typeof(data) FROM "PlatformSettings") AS data, (SELECT jsonb_typeof(meta) FROM "AdminAuditEvent") AS meta`);
    assert.deepEqual({ ...kinds }, { data: "object", meta: "object" });
  });

  test("concurrent settings saves each build on the last one, so none is lost", async () => {
    const { db, platformSettings } = m.db;
    const { savePlatform } = m.platform;
    const { readPlatform } = await import("../platform-settings");
    const admin = { discordId: "100000000000000001", username: "tester", avatarUrl: null };
    await savePlatform((current) => ({ ...current, maxTokens: 1000, model: "" }), admin, () => null);
    // Ten saves at once, each one field off the stored row: without the lock they read the same row and overwrite each other.
    await Promise.all([
      ...Array.from({ length: 9 }, () => savePlatform((current) => ({ ...current, maxTokens: current.maxTokens + 1 }), admin, () => null)),
      savePlatform((current) => ({ ...current, model: "other-page" }), admin, () => null),
    ]);
    const [row] = await db.select().from(platformSettings);
    const { ai } = readPlatform(row?.data);
    assert.equal(ai.maxTokens, 1009);
    assert.equal(ai.model, "other-page");
  });
});
