import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Trampa: en la portada hay también un botón «Entrar» (desactivado); en /entrar el «Entrar» es el del
// formulario. Tras volver a la portada, getByRole('button', { name: 'Entrar' }) sería el de la portada:
// la vuelta se comprueba por la URL y los encabezados, no por ese botón.
// «Cancelar» es un button type="button": no envía el formulario, así que no hay POST /api/Sesion.
// Al cargar cualquier página la app hace GET /api/Sesion (200, también sin sesión): ese sí es normal.
// Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido: no hay errores esperados.

test('test-005-cancela-entrar', async ({ page }) => {
  const tituloPortada = page.getByRole('heading', { level: 1, name: 'Banco Mislata' });
  const accesoTrabajadores = page.getByRole('link', { name: 'Acceso de trabajadores' });
  const tituloEntrar = page.getByRole('heading', { level: 1, name: 'Entrar al panel' });

  // Peticiones POST a /api/Sesion (entrar) durante todo el test: solo se observan.
  const postsSesion: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() === 'POST' && new URL(peticion.url()).pathname.startsWith('/api/Sesion')) {
      postsSesion.push(`${peticion.method()} ${peticion.url()}`);
    }
  });

  async function enLaPortada() {
    await expect(page).toHaveURL(/\/$/);
    await expect(tituloPortada).toBeVisible();
    await expect(accesoTrabajadores).toBeVisible();
    await expect(tituloEntrar).toBeHidden();
  }

  await test.step('Abrir la portada → / con «Banco Mislata» y «Acceso de trabajadores», sin «Entrar al panel»', async () => {
    await page.goto('/');
    await enLaPortada();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel», «Email», «Contraseña», «Cancelar» y «Entrar»', async () => {
    await accesoTrabajadores.click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(tituloEntrar).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Contraseña' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
  });

  await test.step('Pulsar «Cancelar» → vuelve a / con «Banco Mislata» y sin «Entrar al panel»', async () => {
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await enLaPortada();
  });

  await test.step('Recargar la página → sigue en / con «Banco Mislata» y sin «Entrar al panel»', async () => {
    await page.reload();
    await enLaPortada();
  });

  expect(postsSesion, 'no se ha intentado entrar (POST /api/Sesion)').toEqual([]);
});
