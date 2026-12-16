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

  test("usage adds up concurrent writes atomically, per month and per day", async () => {
    const { db } = m.db;
    const { addUsage, recordQuotaHit, usage } = m.guard;
    const now = new Date("2026-11-05T12:00:00Z");
    assert.deepEqual(await usage(db, now), { month: 0, day: 0 });
    await Promise.all(Array.from({ length: 20 }, (_, i) => addUsage(db, { tokens: i % 2 ? 701 : 400, calls: 1 }, now)));
    assert.deepEqual(await usage(db, now), { month: 11_010, day: 11_010 }, "the day's row got the same");
    assert.deepEqual(await usage(db, new Date("2026-12-01T00:00:00Z")), { month: 0, day: 0 }, "a new month starts at zero");
    await Promise.all([recordQuotaHit(db, now), recordQuotaHit(db, now), recordQuotaHit(db, now)]);
    const [row] = await db.select().from(m.db.assistantUsage);
    assert.equal(row?.quotaHits, 3);
    assert.equal(row?.calls, 20);
  });

  test("concurrent reservations at the end of the budget: only the ones that fit go through", async () => {
    const { db } = m.db;
    const { reserveTokens, usage } = m.guard;
    const now = new Date("2027-03-10T12:00:00Z");
    // 20 at once against 1000 a month: each sees the holds before it, so exactly 10 of 100 pass.
    const verdicts = await Promise.all(Array.from({ length: 20 }, () => reserveTokens(db, 100, { month: 1000, day: 0 }, now)));
    assert.equal(verdicts.filter((v) => v === "ok").length, 10);
    assert.equal(verdicts.filter((v) => v === "quota").length, 10);
    assert.deepEqual(await usage(db, now), { month: 1000, day: 1000 });
    const [row] = await db.select().from(m.db.assistantUsage).where(sql`"month" = '2027-03'`);
    assert.equal(row?.calls, 10);
    assert.equal(row?.quotaHits, 10);
    // The day's cap the same way, on a new day of the same month.
    const next = new Date("2027-03-11T08:00:00Z");
    const daily = await Promise.all(Array.from({ length: 5 }, () => reserveTokens(db, 100, { month: 10_000, day: 250 }, next)));
    assert.equal(daily.filter((v) => v === "ok").length, 3);
    assert.equal(daily.filter((v) => v === "daily").length, 2);
    assert.deepEqual(await usage(db, next), { month: 1300, day: 300 });
    assert.equal(await reserveTokens(db, 1, { month: 0, day: 0 }, next), "quota", "a cap of 0 refuses everything");
  });

  test("metered calls hold their worst case, then keep only what the provider reports", async () => {
    const { db } = m.db;
    const { metered, usage } = m.guard;
    const caps = { month: 1_000_000, day: 0 };
    const refused = (reason: string) => new Error(reason);
    const request = { url: "http://provider.invalid", headers: {}, body: { prompt: "x".repeat(400) } };
    // A fake provider: never a real AI call.
    let release!: () => void;
    const answered = new Promise<void>((resolve) => (release = resolve));
    const meter = metered(db, async () => (await answered, { ok: true }), { maxTokens: 1000, caps, refused });
    const call = meter.send(request as never);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const hold = Math.ceil(JSON.stringify(request.body).length / 4) + 1000;
    assert.equal((await usage(db)).month, hold, "the worst case is counted while the call runs");
    release();
    await call;
    meter.onUsage({ inputTokens: 120, outputTokens: 30 });
    await meter.settled();
    assert.equal((await usage(db)).month, 150, "the real usage replaces the hold");

    const failing = metered(db, async () => {
      throw new Error("500 from the AI provider");
    }, { maxTokens: 1000, caps, refused });
    await assert.rejects(failing.send(request as never), /500/);
    await failing.settled();
    assert.equal((await usage(db)).month, 150, "a failed call gives its hold back");
    const [row] = await db.select().from(m.db.assistantUsage).where(sql`"month" = ${m.guard.monthOf()}`);
    assert.equal(row?.calls, 1);

    const full = metered(db, async () => ({}), { maxTokens: 1000, caps: { month: 100, day: 0 }, refused });
    await assert.rejects(full.send(request as never), /^Error: quota$/);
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
