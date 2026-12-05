// One-time setup: creates all of the shop's tables inside the hosted Turso database.
// Run it from the project folder: node prisma/turso-init.mjs
// It only reads TURSO_DATABASE_URL and TURSO_AUTH_TOKEN from the terminal, never from .env.
import { execSync } from "node:child_process";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url || !authToken) {
  console.error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in this terminal first.");
  process.exit(1);
}

// Ask Prisma for the SQL that builds every table in prisma/schema.prisma from scratch.
const out = execSync("npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script", { encoding: "utf8" });
const start = out.indexOf("-- CreateTable"); // skip any status lines Prisma prints before the SQL
if (start < 0) {
  console.error("Prisma did not return any SQL. Output was:\n" + out);
  process.exit(1);
}
const sql = out.slice(start);

const client = createClient({ url, authToken });
await client.executeMultiple(sql);

const { rows } = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
console.log(`Done. ${rows.length} tables now exist in Turso:`);
console.log(rows.map((r) => r.name).join(", "));