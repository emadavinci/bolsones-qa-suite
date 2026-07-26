import { test, expect } from "@playwright/test";

test.describe("Panel de Voluntario", () => {
  test.skip(
    !process.env.VOLUNTARIO_EMAIL || !process.env.VOLUNTARIO_PASSWORD,
    "Faltan credenciales de voluntario en el .env"
  );

  test("accede a su dashboard", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await expect(page).toHaveURL(/\/dashboard\/voluntario/);
    await expect(page.getByRole("heading", { name: "Dashboard del Voluntario" })).toBeVisible();
  });

  test("el menú lateral muestra las secciones del voluntario", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    const menu = ["Dashboard", "Entregas", "Bolsones", "Familias"];
    for (const item of menu) {
      await expect(page.getByRole("link", { name: item })).toBeVisible();
    }
  });

  test("puede navegar a Entregas", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await page.getByRole("link", { name: "Entregas" }).click();
    await expect(page).toHaveURL(/\/dashboard\/voluntario\/entregas/);
  });

  test("puede navegar a Familias", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await page.getByRole("link", { name: "Familias" }).click();
    await expect(page).toHaveURL(/\/dashboard\/voluntario\/familias/);
  });

  test("un voluntario no puede acceder al panel de admin (es redirigido)", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard\/voluntario/);
  });

  test("puede cerrar sesión", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await page.getByRole("button", { name: /cerrar sesión/i }).click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
  });
});
