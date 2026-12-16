import { defineConfig } from "drizzle-kit";

// Schema names were born in Prisma: every table and column is named explicitly in src/db/schema.ts, so no `casing`.
// `drizzle-kit generate` only; never `push` or `migrate` against a live DB (the app migrates itself, db/migrate.mjs).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["public"],
  tablesFilter: ["!_prisma_migrations"],
  dbCredentials: { url: process.env.DATABASE_URL! },
});
