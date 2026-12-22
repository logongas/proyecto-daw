import type { Page } from '@playwright/test';
import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Cada test tiene su propio contexto de navegador, así que la sesión no pasa al siguiente.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.

// Comprueba el panel: encabezado, «Administrador» en la cabecera y el menú con sus siete opciones en orden.
async function comprobarPanel(page: Page) {
  await expect(page).toHaveURL(/\/panel$/);
  const titulo = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
  await expect(titulo).toBeVisible();
  // La cabecera no tiene rol de landmark (ni banner ni header) y Playwright no localiza los
  // «generic» por rol: es el <mat-toolbar> que contiene el título (visto en playwright-cli, 1 elemento).
  // «Administrador» no tiene rol: se localiza por su texto exacto, dentro de la cabecera.
  const cabecera = page.locator('mat-toolbar').filter({ has: titulo });
  await expect(cabecera).toHaveCount(1);
  await expect(cabecera.getByText('Administrador', { exact: true })).toBeVisible();
  // En el menú, «Trabajadores» es un link y «Salir» un button; las otras son links desactivados
  // (aria-disabled, sin href). La instantánea ARIA comprueba roles, nombres y orden, y con
  // /children: equal exige que sean exactamente esas siete opciones (ni una más).
  await expect(page.getByRole('navigation', { name: 'Menú del panel' })).toMatchAriaSnapshot(`
    - navigation "Menú del panel":
      - /children: equal
      - link "Clientes"
      - link "Bloqueados"
      - link "Límites"
      - link "Bancos"
      - link "Trabajadores"
      - link "Mis datos"
      - button "Salir"
  `);
}

test('test-001-entra-en-el-panel', async ({ page }) => {
  await test.step('Abrir la portada → se ve «Banco Mislata» y «Acceso de trabajadores», no el panel', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Banco Mislata' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Panel de Banco Mislata' })).toHaveCount(0);
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel», sus campos y botones', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar al panel' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Contraseña' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  });

  await test.step('Entrar como Administrador → panel con cabecera, bienvenida y menú lateral', async () => {
    await page.getByRole('textbox', { name: 'Email' }).fill('admin@bancomislata.es');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('admin1234');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    // Tras «Entrar» la app hace POST /api/Sesion y navega a /panel: comprobarPanel espera primero a la URL.
    await comprobarPanel(page);
    await expect(page.getByRole('paragraph').filter({ hasText: 'Elige una opción del menú para empezar.' })).toBeVisible();
  });

  await test.step('Recargar la página → sigue en el panel con «Administrador» y el mismo menú', async () => {
    await page.reload();
    await comprobarPanel(page);
  });
});
