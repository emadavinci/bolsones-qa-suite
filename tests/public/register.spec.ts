import { test, expect, Page } from "@playwright/test";

/**
 * IMPORTANTE: estos tests solo cubren validaciones del lado del cliente.
 * A propósito NO probamos el registro exitoso: eso crearía una cuenta real
 * en el Firebase de producción del sitio. Para cubrir ese caso habría que
 * apuntar a un proyecto de Firebase de staging/testing separado.
 */

const fillField = async (page: Page, placeholder: string, value: string) => {
  await page.getByPlaceholder(placeholder).fill(value);
};

const goToRegister = async (page: Page) => {
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: /registrate como voluntario/i })).toBeVisible();
};

const submit = async (page: Page) => {
  await page.getByRole("button", { name: /registrarme como voluntario/i }).click();
};

test.describe("Validaciones del formulario de registro (voluntario)", () => {
  test("nombre vacío muestra error", async ({ page }) => {
    await goToRegister(page);
    await submit(page);
    await expect(page.getByText("Ingresá tu nombre.")).toBeVisible();
  });

  test("apellido vacío muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await submit(page);
    await expect(page.getByText("Ingresá tu apellido.")).toBeVisible();
  });

  test("DNI vacío muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await submit(page);
    await expect(page.getByText("Ingresá tu DNI.")).toBeVisible();
  });

  test("DNI con menos de 8 dígitos muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "123");
    await submit(page);
    await expect(page.getByText("El DNI debe tener exactamente 8 dígitos.")).toBeVisible();
  });

  test("menor de 18 años no puede registrarse", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "40111222");
    await fillField(page, "18", "16");
    await submit(page);
    await expect(
      page.getByText("Debés tener al menos 18 años para registrarte como voluntario.")
    ).toBeVisible();
  });

  test("contraseña vacía muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "40111222");
    await fillField(page, "18", "25");
    await submit(page);
    await expect(page.getByText("Ingresá una contraseña.")).toBeVisible();
  });

  test("contraseña de menos de 6 caracteres muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "40111222");
    await fillField(page, "18", "25");
    await fillField(page, "Mínimo 6 caracteres", "123");
    await submit(page);
    await expect(page.getByText("La contraseña debe tener al menos 6 caracteres.")).toBeVisible();
  });

  test("confirmar contraseña vacío muestra error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "40111222");
    await fillField(page, "18", "25");
    await fillField(page, "Mínimo 6 caracteres", "secreto123");
    await submit(page);
    await expect(page.getByText("Confirmá tu contraseña.")).toBeVisible();
  });

  test("contraseñas que no coinciden muestran error", async ({ page }) => {
    await goToRegister(page);
    await fillField(page, "Tu nombre", "Juana");
    await fillField(page, "Tu apellido", "Pérez");
    await fillField(page, "12345678", "40111222");
    await fillField(page, "18", "25");
    await fillField(page, "Mínimo 6 caracteres", "secreto123");
    await fillField(page, "Repetí tu contraseña", "otraCosa456");
    await submit(page);
    await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible();
  });

  test("el DNI solo acepta dígitos (se filtran letras automáticamente)", async ({ page }) => {
    // Este campo es un input controlado de React con una transformación en
    // onChange (value.replace(/\D/g, "")). .fill() inserta el valor final
    // de un saque vía CDP y no siempre dispara el ciclo de eventos igual
    // que un tipeo real, lo que puede dar resultados inconsistentes contra
    // este tipo de input. pressSequentially() sí tipea carácter por
    // carácter como un usuario real, así que el filtro de React corre en
    // cada tecla de forma confiable.
    await goToRegister(page);
    await page.getByPlaceholder("12345678").pressSequentially("ab12cd34ef56", { delay: 20 });
    await expect(page.getByPlaceholder("12345678")).toHaveValue("123456");
  });
});
