import { defineConfig } from "@playwright/test";
const db = process.env.TEST_DATABASE_URL ?? "postgres://roamola:test@localhost:5432/roamola_test";
export default defineConfig({ testDir: "tests/e2e", workers: 1, timeout: 60000, reporter: [["list"]], use: { baseURL: "http://localhost:3100", ...(process.env.CHROMIUM ? { launchOptions: { executablePath: process.env.CHROMIUM } } : {}) },
  webServer: { command: "node tests/fresh.mjs && node scripts/migrate.mjs && npx next start -p 3100", url: "http://localhost:3100/api/health", timeout: 60000, reuseExistingServer: false, env: { DATABASE_URL: db, DEV_ACCESS_PASSWORD: "test-build-code", SITE_URL: "http://localhost:3100", INSECURE_COOKIES: "1" } } });
