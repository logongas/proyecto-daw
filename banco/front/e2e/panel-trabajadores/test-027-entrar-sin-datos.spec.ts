import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// La validación es del front: al pulsar «Entrar» no se hace ninguna petición a la API, así que no hay
// errores provocados que declarar (ni console.error ni respuestas 4xx/5xx).

test('test-027-entrar-sin-datos', async ({ page }) => {
  const entrarAlPanel = page.getByRole('heading', { level: 1, name: 'Entrar al panel' });
  const email = page.getByRole('textbox', { name: 'Email' });
  const contrasena = page.getByRole('textbox', { name: 'Contraseña' });
  // En /entrar solo hay un botón «Entrar» (el desactivado de la portada ya no está); exact para no
  // confundirlo con otros nombres que lo contengan.
  const botonEntrar = page.getByRole('button', { name: 'Entrar', exact: true });
  // Los mensajes son un div role="alert" con un botón «Cerrar» y una lista; cada elemento lleva
  // delante «Error:» (validado en playwright-cli: 1 alert con 2 elementos).
  const mensajes = page.getByRole('alert');

  await test.step('Abrir la portada → se ven «Banco Mislata» y «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Banco Mislata' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel», los campos vacíos y sin mensajes', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(email).toBeVisible();
    await expect(email).toHaveValue('');
    // «Contraseña» es de type password; junto a él está el botón «Ver la contraseña».
    await expect(contrasena).toBeVisible();
    await expect(contrasena).toHaveValue('');
    await expect(botonEntrar).toBeVisible();
    await expect(mensajes).toHaveCount(0);
  });

  await test.step('Pulsar «Entrar» sin escribir nada → sigue en /entrar con «Escribe el email» y «Escribe la contraseña»', async () => {
    await botonEntrar.click();
    // Se espera al alert antes de lo demás.
    await expect(mensajes).toBeVisible();
    await expect(mensajes.getByRole('listitem')).toHaveText([
      'Error: Escribe el email',
      'Error: Escribe la contraseña',
    ]);
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Panel de Banco Mislata' })).toHaveCount(0);
  });

  await test.step('Ir a /panel → la app lleva a /entrar sin ningún mensaje (no hay sesión)', async () => {
    await page.goto('/panel');
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(mensajes).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Panel de Banco Mislata' })).toHaveCount(0);
  });
});
