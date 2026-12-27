import pg from "pg";
// Dates come back as plain YYYY-MM-DD text, counts and numerics as numbers.
pg.types.setTypeParser(1082, (v) => v); pg.types.setTypeParser(20, Number); pg.types.setTypeParser(1700, Number);
const g = globalThis as unknown as { pool?: pg.Pool };
const pool = () => (g.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10, options: "-c search_path=app" }));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function q<T = any>(sql: string, args: unknown[] = []): Promise<T[]> { return (await pool().query(sql, args)).rows as T[]; }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function one<T = any>(sql: string, args: unknown[] = []): Promise<T | null> { return (await q<T>(sql, args))[0] ?? null; }
/** Runs several queries together: all of them count, or none. */
export async function tx<T>(run: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try { await c.query("begin"); const r = await run(c); await c.query("commit"); return r; } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
/** At most `max` tries per `minutes` for a key. Shared by every copy of the app. */
export async function allow(key: string, max: number, minutes: number) {
  await q("delete from hit where at < now() - interval '1 day'");
  const r = await one<{ n: number }>("select count(*) n from hit where key = $1 and at > now() - make_interval(mins => $2)", [key, minutes]);
  if ((r?.n ?? 0) >= max) return false;
  await q("insert into hit (key) values ($1)", [key]); return true;
}
