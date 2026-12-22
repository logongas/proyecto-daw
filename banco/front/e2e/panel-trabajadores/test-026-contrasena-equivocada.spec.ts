import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// El trabajador Administrador (admin@bancomislata.es, contraseña admin1234) lo trae la app al arrancar.
// Error provocado: el POST /api/Sesion con la contraseña equivocada responde 422 y la consola muestra
// «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)».
test.use({ erroresEsperados: [/422/] });

const MENSAJE = 'La contraseña no es correcta';
const EMAIL_ADMIN = 'admin@bancomislata.es';

test('test-026-contrasena-equivocada', async ({ page }) => {
  const entrarAlPanel = page.getByRole('heading', { level: 1, name: 'Entrar al panel' });
  const email = page.getByRole('textbox', { name: 'Email' });
  const contrasena = page.getByRole('textbox', { name: 'Contraseña' });
  // Los mensajes son un div role="alert" con un botón «Cerrar» y una lista; cada elemento lleva
  // delante «Error:». Se acota el alert por su texto (validado en playwright-cli: 1 elemento).
  const mensaje = page.getByRole('alert').filter({ hasText: MENSAJE });

  await test.step('Abrir la portada → se ven «Banco Mislata» y «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Banco Mislata' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel», sus campos y sin el mensaje', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(email).toBeVisible();
    await expect(contrasena).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar', exact: true })).toBeVisible();
    await expect(mensaje).toHaveCount(0);
  });

  await test.step('Entrar con la contraseña equivocada → sigue en /entrar con «La contraseña no es correcta»', async () => {
    await email.fill(EMAIL_ADMIN);
    await contrasena.fill('otraclave');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    // Tras «Entrar» la app hace POST /api/Sesion, que responde 422: se espera al alert antes de lo demás.
    await expect(mensaje).toBeVisible();
    await expect(mensaje.getByRole('listitem')).toHaveText(`Error: ${MENSAJE}`);
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    // La «Contraseña» también conserva lo escrito, pero el escenario solo pide el email.
    await expect(email).toHaveValue(EMAIL_ADMIN);
    await expect(page.getByRole('heading', { name: 'Panel de Banco Mislata' })).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue en /entrar con los campos vacíos y sin el mensaje', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(email).toHaveValue('');
    await expect(contrasena).toHaveValue('');
    await expect(mensaje).toHaveCount(0);
  });

  await test.step('Ir a /panel → la app lleva a /entrar (no hay sesión)', async () => {
    await page.goto('/panel');
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(entrarAlPanel).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Panel de Banco Mislata' })).toHaveCount(0);
  });
});
