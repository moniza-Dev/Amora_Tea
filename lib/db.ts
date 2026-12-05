import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/lib/generated/prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };

// Online (Vercel): TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are set, so the hosted Turso database is used.
// At home: they are not set, so the local file (DATABASE_URL, default prisma/dev.db) is used, exactly as before.
function createAdapter() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  if (tursoUrl) return new PrismaLibSql({ url: tursoUrl, authToken: process.env.TURSO_AUTH_TOKEN });
  return new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });
}

export const db = g.prisma ?? new PrismaClient({ adapter: createAdapter() });

if (process.env.NODE_ENV !== "production") g.prisma = db;