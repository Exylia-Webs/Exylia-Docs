// Runs once per container before the server (Dockerfile CMD), and as `bun run db:migrate` in development.
// 1. Takes an advisory lock, so two overlapping rollouts never migrate at once.
// 2. A database Prisma built (public._prisma_migrations, no drizzle history) adopts drizzle/0000_baseline.sql
//    without running it, but only when its Prisma history is exactly prisma-baseline.json, every step finished;
//    anything else throws, the container never turns healthy and the old one keeps serving.
// 3. Applies pending Drizzle migrations (one transaction).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const folder = new URL("../drizzle/", import.meta.url);
const read = (name) => readFileSync(new URL(name, folder), "utf8");
const LOCK = 727_001_502; // any constant, the same in every version of this file (Utils uses ...501)

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  await sql`SELECT pg_advisory_lock(${LOCK})`;
  const [found] = await sql`SELECT to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS drizzle, to_regclass('public._prisma_migrations') IS NOT NULL AS prisma`;
  if (!found.drizzle && found.prisma) {
    const expected = JSON.parse(read("prisma-baseline.json")).sort();
    const rows = await sql`SELECT migration_name AS name, finished_at IS NOT NULL AND rolled_back_at IS NULL AS ok FROM public._prisma_migrations ORDER BY migration_name`;
    const names = rows.map((row) => row.name);
    if (JSON.stringify(names) !== JSON.stringify(expected) || rows.some((row) => !row.ok)) {
      throw new Error(`Prisma history is not the baseline: expected ${expected.join(", ")}; found ${rows.map((row) => `${row.name}${row.ok ? "" : " (unfinished or rolled back)"}`).join(", ")}`);
    }
    const [baseline] = JSON.parse(read("meta/_journal.json")).entries;
    const hash = createHash("sha256").update(read(`${baseline.tag}.sql`)).digest("hex");
    // The table as Drizzle's migrator creates it; the baseline counts as applied at its journal time.
    await sql.begin(async (tx) => {
      await tx`CREATE SCHEMA IF NOT EXISTS drizzle`;
      await tx`CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`;
      await tx`INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES (${hash}, ${baseline.when})`;
    });
    console.log(`adopted the Prisma database at ${baseline.tag}`);
  }
  await migrate(drizzle(sql), { migrationsFolder: new URL(folder).pathname });
  console.log("migrations applied");
} finally {
  await sql`SELECT pg_advisory_unlock(${LOCK})`.catch(() => {});
  await sql.end();
}
