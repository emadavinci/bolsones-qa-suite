import { test, expect } from "@playwright/test";

test.describe("Panel de Familia", () => {
  test.skip(
    !process.env.FAMILIA_EMAIL || !process.env.FAMILIA_PASSWORD,
    "Faltan credenciales de familia en el .env"
  );

  test("accede a su dashboard", async ({ page }) => {
    await page.goto("/dashboard/familia");
    await expect(page).toHaveURL(/\/dashboard\/familia/);
    await expect(page.getByRole("heading", { name: /bienvenidx/i })).toBeVisible();
    await expect(page.getByText("Resumen de tu familia y próximos bolsones")).toBeVisible();
  });

  test("una familia no puede acceder al panel de admin (es redirigida)", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/dashboard\/familia/);
  });

  test("una familia no puede acceder al panel de voluntario (es redirigida)", async ({ page }) => {
    await page.goto("/dashboard/voluntario");
    await expect(page).toHaveURL(/\/dashboard\/familia/);
  });
});
