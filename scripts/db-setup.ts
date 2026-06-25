/**
 * Apply prisma/init.sql (pgvector extension, tables, HNSW index) over the
 * Prisma connection — no `psql` binary needed, so it runs inside the Railway
 * runtime image. Every statement in init.sql is idempotent (IF NOT EXISTS /
 * CREATE EXTENSION IF NOT EXISTS), so this is safe to run on every deploy.
 *
 *   npm run db:setup
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { getDb } from "../src/lib/db";

function statements(sql: string): string[] {
  return sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--")) // drop comment lines
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function main() {
  const sql = readFileSync(path.join(process.cwd(), "prisma", "init.sql"), "utf8");
  const db = getDb();
  const stmts = statements(sql);
  for (const stmt of stmts) {
    await db.$executeRawUnsafe(stmt);
    console.log("  ✓", stmt.split("\n")[0].slice(0, 64));
  }
  console.log(`Applied ${stmts.length} statements.`);
  await db.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  process.exit(1);
});
