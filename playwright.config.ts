import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

const BASE_URL = process.env.BASE_URL || "https://heart-bolsones-volunteers.web.app";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false, // es un sitio real en producción: evitamos pisarnos entre tests
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["html", { open: "never" }], ["list"]],

  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
  },

  projects: [
    // 1) Login: guarda la sesión de cada rol en playwright/.auth/*.json
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },

    // 2) Todo lo que NO requiere estar logueado
    {
      name: "public",
      testDir: "./tests/public",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "auth-flows",
      testDir: "./tests/auth",
      use: { ...devices["Desktop Chrome"] },
    },

    // 3) Un proyecto por rol, reutilizando la sesión ya logueada
    {
      name: "admin",
      testDir: "./tests/admin",
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: "playwright/.auth/admin.json" },
    },
    {
      name: "voluntario",
      testDir: "./tests/voluntario",
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: "playwright/.auth/voluntario.json" },
    },
    {
      name: "familia",
      testDir: "./tests/familia",
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: "playwright/.auth/familia.json" },
    },
  ],
});
