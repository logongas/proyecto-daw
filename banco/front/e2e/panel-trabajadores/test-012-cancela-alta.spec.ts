import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// En todo el recorrido solo hay GET/POST /api/Sesion y GET /api/Trabajador, todos 200, y la consola no tiene errores:
// no hay errores esperados.
// Solo se comprueban las filas propias (la de Carmen, que no tiene que estar, y la del Administrador por su DNI), no el
// número total de filas.

// DNI de la Carmen de test-007-alta-carmen: si una ejecución anterior la dejó, rompería la partida.
const DNI_CARMEN_007 = '34567890V';

// Partida «Solo existe el Administrador»: se borra por la app a cualquier Carmen que haya quedado.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [DNI_CARMEN_007, 'Carmen']);
  await page.context().clearCookies();
});

// El test no crea nada (cancela el alta). Por si un fallo de la app llegara a crear a Carmen, se limpia igual (Notes del
// guion): fila de Carmen → «Editar trabajador» → «Borrar» → «Aceptar», solo si existe.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [DNI_CARMEN_007, 'Carmen']);
});

test('test-012-cancela-alta', async ({ page }) => {
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaCarmen = page.getByRole('row').filter({ hasText: 'Carmen' });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });

  // «Cancelar» no tiene que hacer ninguna petición que cambie datos: se observan (sin actuar sobre la app) las
  // peticiones que no son GET a /api/Trabajador.
  const cambiosTrabajador: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() !== 'GET' && /\/api\/Trabajador/.test(peticion.url())) {
      cambiosTrabajador.push(`${peticion.method()} ${peticion.url()}`);
    }
  });

  await test.step('Abrir la portada → «Banco Mislata» y el enlace «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Banco Mislata' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel»', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar al panel' })).toBeVisible();
  });

  await test.step('Entrar como Administrador → /panel con «Panel de Banco Mislata»', async () => {
    await page.getByRole('textbox', { name: 'Email' }).fill(ADMIN.email);
    await page.getByRole('textbox', { name: 'Contraseña' }).fill(ADMIN.contrasena);
    // En la portada hay otro botón «Entrar»: aquí es el del formulario, por nombre exacto.
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' })).toBeVisible();
  });

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla, el Administrador y sin Carmen', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de mirar Carmen.
    await expect(filaAdmin.getByRole('cell')).toHaveText([
      'Administrador',
      'Banco Mislata',
      ADMIN.dni,
      ADMIN.email,
      /.+/,
    ]);
    await expect(filaCarmen).toHaveCount(0);
  });

  await test.step('Pulsar «Nuevo trabajador» → diálogo con sus cinco campos, «Cancelar» y «Guardar»', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await expect(dialogoNuevo.getByRole('heading', { level: 2, name: 'Nuevo trabajador' })).toBeVisible();
    for (const nombre of ['Nombre', 'Apellidos', 'DNI', 'Email', 'Contraseña']) {
      await expect(dialogoNuevo.getByRole('textbox', { name: nombre })).toBeVisible();
    }
    await expect(dialogoNuevo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('button', { name: 'Guardar' })).toBeVisible();
  });

  await test.step('Escribir «Carmen» en «Nombre» → el campo tiene «Carmen»', async () => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill('Carmen');
    await expect(dialogoNuevo.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Carmen');
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo, sigue el listado con el Administrador y sin Carmen', async () => {
    // En la página de «Entrar al panel» también hay un «Cancelar»: el del alta se busca dentro del diálogo.
    await dialogoNuevo.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas
    // (si no, el toHaveCount(0) de Carmen pasaría sin mirar nada).
    await expect(dialogoNuevo).toBeHidden();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    // Cancelar no hace ninguna petición (ni POST ni otra que cambie datos).
    expect(cambiosTrabajador).toEqual([]);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores, con el Administrador y sin Carmen', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de mirar Carmen.
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    expect(cambiosTrabajador).toEqual([]);
  });
});
