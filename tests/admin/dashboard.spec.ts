import { test, expect } from "@playwright/test";

test.describe("Panel de Admin", () => {
  test.skip(
    !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD,
    "Faltan credenciales de admin en el .env"
  );

  test("accede al dashboard y ve el resumen general", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByText("Resumen general de bolsones solidarios")).toBeVisible();
  });

  test("el menú lateral tiene todos los accesos principales", async ({ page }) => {
    await page.goto("/dashboard");
    const menu = [
      "Dashboard",
      "Gestión de Familias",
      "Gestión de Bolsones",
      "Entregas",
      "Comunicación",
      "Stock",
      "Finanzas",
      "Reportes",
    ];
    for (const item of menu) {
      await expect(page.getByRole("link", { name: item })).toBeVisible();
    }
  });

  test("puede navegar a Gestión de Familias", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Gestión de Familias" }).click();
    await expect(page).toHaveURL(/\/families/);
  });

  test("puede navegar a Stock", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Stock" }).click();
    await expect(page).toHaveURL(/\/stock/);
  });

  test("un admin que intenta ver el panel de voluntario es redirigido a su dashboard", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("puede cerrar sesión", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /cerrar sesión/i }).click();
    await expect(page).toHaveURL(/^\/$|\/login/, { timeout: 10_000 });
  });
});
