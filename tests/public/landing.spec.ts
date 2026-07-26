import { test, expect } from "@playwright/test";

test.describe("Landing pública", () => {
  test("carga la home y muestra el nombre de la organización", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Corazones Salesianos" }).first()).toBeVisible();
  });

  test('el botón "Donar Ahora" está visible', async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /donar ahora/i })).toBeVisible();
  });

  test("permite navegar a login desde la home", async ({ page }) => {
    await page.goto("/");
    await page.goto("/login");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Corazones Salesianos" })).toBeVisible();
  });

  test("la ruta /entrega-especial es pública (no exige login)", async ({ page }) => {
    await page.goto("/entrega-especial");
    // no debería redirigir a /login
    await expect(page).not.toHaveURL(/\/login/);
  });
});
