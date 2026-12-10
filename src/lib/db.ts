import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Pool cap per process (RT-01: the shared Postgres has 100 backends for every app). A web's 5 are split
// between its NODE_WORKERS copies; bots and gateways get theirs from DATABASE_POOL_MAX in the Dockerfile.
const poolMax = Number(process.env.DATABASE_POOL_MAX) || Math.max(2, Math.floor(5 / (Number(process.env.NODE_WORKERS) || 1)));

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// One client per process; dev hot reload would otherwise open a new pool per edit.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: poolMax, connectionTimeoutMillis: 10_000 }) });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
