import { defineConfig } from "@playwright/test";
const db = process.env.TEST_DATABASE_URL ?? "postgres://roamola:test@localhost:5432/roamola_test";
const env = { DATABASE_URL: db, DEV_ACCESS_PASSWORD: "test-build-code", INSECURE_COOKIES: "1" };
// 3100 is the site with no supplier keys. 3101 is the same site with hotel prices on, using the stand-in supplier on 3199.
export default defineConfig({ testDir: "tests/e2e", workers: 1, timeout: 60000, reporter: [["list"]], use: { baseURL: "http://localhost:3100", ...(process.env.CHROMIUM ? { launchOptions: { executablePath: process.env.CHROMIUM } } : {}) },
  webServer: [
    { command: "node tests/fresh.mjs && node scripts/migrate.mjs && npx next start -p 3100", url: "http://localhost:3100/api/health", timeout: 60000, reuseExistingServer: false, env: { ...env, SITE_URL: "http://localhost:3100", POSTOQUE_KEYS_URL: "http://localhost:3198" } },
    { command: "node tests/mock-hotels.mjs", url: "http://localhost:3199/up", reuseExistingServer: false },
    { command: "npx next start -p 3101", url: "http://localhost:3101/api/health", timeout: 60000, reuseExistingServer: false, env: { ...env, SITE_URL: "http://localhost:3101", NUITEE_KEY: "prod_stand_in", NUITEE_URL: "http://localhost:3199", STAY_ORIGIN: "http://localhost:3199" } },
  ] });
