// Applies new files in /migrations, in order, once each. Runs on every start.
import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import pg from "pg";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
try { await db.connect(); } catch (e) { console.error("Database not reachable:", e.message); process.exit(1); }
await db.query("select pg_advisory_lock(8412026)");
await db.query("create schema if not exists app; create table if not exists app.migration (name text primary key, hash text not null, at timestamptz not null default now())");
const done = new Map((await db.query("select name, hash from app.migration")).rows.map((r) => [r.name, r.hash]));
for (const name of readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort()) {
  const sql = readFileSync(`migrations/${name}`, "utf8"), hash = createHash("sha256").update(sql).digest("hex");
  if (done.has(name)) { if (done.get(name) !== hash) { console.error(`${name} was changed after it was applied. Add a new file instead.`); process.exit(1); } continue; }
  try { await db.query("begin"); await db.query("set local search_path to app"); await db.query(sql); await db.query("insert into app.migration (name, hash) values ($1, $2)", [name, hash]); await db.query("commit"); console.log("applied", name); }
  catch (e) { await db.query("rollback"); console.error(`${name} failed:`, e.message); process.exit(1); }
}
await db.end();
