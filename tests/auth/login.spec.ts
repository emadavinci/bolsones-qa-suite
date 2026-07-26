import { test, expect } from "@playwright/test";

test.describe("Login", () => {
  test("muestra error con credenciales inexistentes", async ({ page }) => {
    await page.goto("/login");
    await page.locator("#email").fill("usuario-que-no-existe@test.com");
    await page.locator("#password").fill("passwordInventada123");
    await page.getByRole("button", { name: /iniciar sesión/i }).click();

    await expect(page.getByText(/credenciales inválidas|no existe un usuario/i)).toBeVisible({
      timeout: 10_000,
    });
    // sigue en /login, no debe redirigir
    await expect(page).toHaveURL(/\/login/);
  });

  test("no permite enviar el formulario con campos vacíos", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /iniciar sesión/i }).click();
    await expect(page.getByText("Por favor completá todos los campos.")).toBeVisible();
  });

  test("el toggle de mostrar/ocultar contraseña funciona", async ({ page }) => {
    await page.goto("/login");
    const passwordInput = page.locator("#password");
    await passwordInput.fill("algoSecreto");
    await expect(passwordInput).toHaveAttribute("type", "password");

    // botón "ojito" al lado del input de contraseña
    await page.locator("#password").locator("..").getByRole("button").click();
    await expect(passwordInput).toHaveAttribute("type", "text");
  });

  test('el link "¿Quieres cambiar tu contraseña?" navega a recuperar contraseña', async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /quieres cambiar tu contraseña/i }).click();
    await expect(page).toHaveURL(/recuperarcontrasena/i);
  });

  test('el link de registro navega al formulario de voluntario', async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /registrarse como voluntario/i }).click();
    await expect(page).toHaveURL(/\/register/);
  });
});

test.describe("Protección de rutas (sin sesión)", () => {
  const protectedRoutes = [
    "/dashboard",
    "/families",
    "/bolsones",
    "/deliveries",
    "/stock",
    "/finances",
    "/reports",
    "/users",
    "/dashboard/voluntario",
    "/dashboard/familia",
  ];

  for (const route of protectedRoutes) {
    test(`redirige a /login al pedir "${route}" sin estar logueado`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
    });
  }
});
