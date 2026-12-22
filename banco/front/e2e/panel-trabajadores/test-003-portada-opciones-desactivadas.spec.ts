import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Los dos botones son <button type="button" disabled>: toBeDisabled() comprueba que se ven desactivados.
// Trampa: click() sobre un botón desactivado espera a que se active y acaba en timeout. Para pulsarlo
// como un usuario se usa click({ force: true }) y luego se comprueba que la URL y la página no cambian.
// Al pulsar no se hace ninguna petición a la API ni hay mensajes en la consola: no hay errores esperados.

test('test-003-portada-opciones-desactivadas', async ({ page }) => {
  const bancoMislata = page.getByRole('heading', { level: 1, name: 'Banco Mislata' });
  const hazteCliente = page.getByRole('button', { name: 'Hazte cliente' });
  // exact: true, para no confundirlo con otros nombres que contengan «Entrar».
  const entrar = page.getByRole('button', { name: 'Entrar', exact: true });

  await test.step('Abrir la portada → «Banco Mislata», «Acceso de trabajadores» y los dos botones desactivados', async () => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/);
    await expect(bancoMislata).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
    await expect(hazteCliente).toBeVisible();
    await expect(hazteCliente).toBeDisabled();
    await expect(entrar).toBeVisible();
    await expect(entrar).toBeDisabled();
  });

  await test.step('Pulsar «Hazte cliente» → no pasa nada: sigue en / y los botones siguen desactivados', async () => {
    await hazteCliente.click({ force: true });
    await expect(page).toHaveURL(/\/$/);
    await expect(bancoMislata).toBeVisible();
    await expect(hazteCliente).toBeDisabled();
    await expect(entrar).toBeDisabled();
  });

  await test.step('Pulsar «Entrar» → no pasa nada: sigue en /, sin «Entrar al panel» y los botones siguen desactivados', async () => {
    await entrar.click({ force: true });
    await expect(page).toHaveURL(/\/$/);
    await expect(bancoMislata).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Entrar al panel' })).toHaveCount(0);
    await expect(hazteCliente).toBeDisabled();
    await expect(entrar).toBeDisabled();
  });
});
