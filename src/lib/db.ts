import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../db/schema";

export * from "../db/schema";

function open() {
  const pg = postgres(process.env.DATABASE_URL!, {
    // Admin panel and the assistant's two counters: a handful of short queries per request.
    max: 5,
    idle_timeout: 30,
    // A transaction left open (a hung request) is ended by the server instead of holding locks.
    // UTC session: `timestamp` columns have no zone and Prisma always wrote UTC, so DEFAULT CURRENT_TIMESTAMP and NOW()
    // must too, whatever the server's own TimeZone is (a dev server in America/Santiago stored local time otherwise).
    connection: { application_name: "exylia-docs", idle_in_transaction_session_timeout: 10_000, TimeZone: "UTC" },
  });
  return drizzle(pg, { schema });
}

export type Db = ReturnType<typeof open>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const globalForDb = globalThis as unknown as { db?: Db };

// One pool per process (postgres.js connects lazily, on the first query); dev hot reload would otherwise open a new pool per edit.
export const db = globalForDb.db ?? open();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
