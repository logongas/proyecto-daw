import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Cada test tiene su propio contexto de navegador, así que la sesión no pasa al siguiente.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Sin errores provocados: el fixture de errores falla si hay console.error o respuestas 5xx.

test('test-021-sale-del-panel', async ({ page }) => {
  const tituloPortada = page.getByRole('heading', { level: 1, name: 'Banco Mislata' });
  const accesoTrabajadores = page.getByRole('link', { name: 'Acceso de trabajadores' });
  const tituloEntrar = page.getByRole('heading', { level: 1, name: 'Entrar al panel' });
  const tituloPanel = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
  const email = page.getByRole('textbox', { name: 'Email' });
  const contrasena = page.getByRole('textbox', { name: 'Contraseña' });
  // «Salir» es un button dentro de la navegación «Menú del panel» (1 en el panel, 0 en la portada).
  const salir = page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('button', { name: 'Salir' });

  await test.step('Abrir la portada → URL / con «Banco Mislata» y «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/);
    await expect(tituloPortada).toBeVisible();
    await expect(accesoTrabajadores).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel», sus campos y botones', async () => {
    await accesoTrabajadores.click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(tituloEntrar).toBeVisible();
    await expect(email).toBeVisible();
    await expect(contrasena).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    // En la portada también hay un botón «Entrar» desactivado: aquí es el del formulario (nombre exacto).
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  });

  await test.step('Entrar como Administrador → /panel con «Administrador» y el botón «Salir» en el menú', async () => {
    await email.fill('admin@bancomislata.es');
    await contrasena.fill('admin1234');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    // Tras «Entrar» la app hace POST /api/Sesion y navega a /panel: se espera a la URL y al encabezado.
    await expect(page).toHaveURL(/\/panel$/);
    await expect(tituloPanel).toBeVisible();
    // «Administrador» no tiene rol: se localiza por su texto exacto.
    await expect(page.getByText('Administrador', { exact: true })).toBeVisible();
    await expect(salir).toBeVisible();
  });

  await test.step('Pulsar «Salir» → vuelve a la portada y ya no se ve el panel ni «Salir»', async () => {
    await salir.click();
    // Al pulsar «Salir» la app hace DELETE /api/Sesion y navega a /: se espera a la URL.
    await expect(page).toHaveURL(/\/$/);
    await expect(tituloPortada).toBeVisible();
    await expect(accesoTrabajadores).toBeVisible();
    await expect(tituloPanel).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Salir' })).toHaveCount(0);
  });

  await test.step('Ir a /panel → la app lleva a /entrar con «Entrar al panel» y sin el panel', async () => {
    // Carga completa: la app comprueba la sesión (GET /api/Sesion) y redirige sola a /entrar.
    await page.goto('/panel');
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(tituloEntrar).toBeVisible();
    await expect(email).toBeVisible();
    await expect(contrasena).toBeVisible();
    await expect(tituloPanel).toHaveCount(0);
  });
});
