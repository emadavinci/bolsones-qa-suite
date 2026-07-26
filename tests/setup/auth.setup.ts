import { test as setup, expect } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

type RoleConfig = {
  key: string;
  email: string | undefined;
  password: string | undefined;
  expectedUrl: RegExp;
  storageFile: string;
};

const roles: RoleConfig[] = [
  {
    key: "admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    expectedUrl: /\/dashboard$/,
    storageFile: "playwright/.auth/admin.json",
  },
  {
    key: "voluntario",
    email: process.env.VOLUNTARIO_EMAIL,
    password: process.env.VOLUNTARIO_PASSWORD,
    expectedUrl: /\/dashboard\/voluntario/,
    storageFile: "playwright/.auth/voluntario.json",
  },
  {
    key: "familia",
    email: process.env.FAMILIA_EMAIL,
    password: process.env.FAMILIA_PASSWORD,
    expectedUrl: /\/dashboard\/familia/,
    storageFile: "playwright/.auth/familia.json",
  },
];

for (const role of roles) {
  setup(`autenticar como ${role.key}`, async ({ page }) => {
    setup.skip(
      !role.email || !role.password,
      `Faltan credenciales para el rol "${role.key}". Completá ${role.key.toUpperCase()}_EMAIL y ${role.key.toUpperCase()}_PASSWORD en tu .env`
    );

    await page.goto("/login");
    await page.locator("#email").fill(role.email!);
    await page.locator("#password").fill(role.password!);
    await page.getByRole("button", { name: /iniciar sesión/i }).click();

    await expect(page).toHaveURL(role.expectedUrl, { timeout: 10_000 });

    await page.context().storageState({ path: role.storageFile });
  });
}
