// Empties the test database. Refuses to touch anything that isn't named for tests.
import pg from "pg";
const u = new URL(process.env.DATABASE_URL); if (!u.pathname.endsWith("_test") || !["localhost", "127.0.0.1"].includes(u.hostname)) { console.error("Not a local test database"); process.exit(1); }
const c = new pg.Client({ connectionString: u.href }); await c.connect(); await c.query("drop schema if exists app cascade"); await c.end();
