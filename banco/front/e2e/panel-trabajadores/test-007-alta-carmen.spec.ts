import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido: no hay errores esperados.
// Solo se comprueban las filas propias (Administrador por su DNI y Carmen por el suyo), no el número total de filas.

const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};

// La fecha de alta se muestra como dd/MM/yyyy. La de hoy se calcula con la hora local, como la del navegador:
// puede fallar si el test cruza la medianoche. La fecha del Administrador es la de creación de la base: no se comprueba.
function hoy(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// El DNI y el email de Carmen son fijos (los da el escenario, sin <timestamp>): si quedan restos de una ejecución
// anterior, el paso 4 fallaría. Por eso se borra a Carmen por la app antes (partida «Solo existe el
// Administrador») y después del test.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): fila de Carmen → «Editar trabajador» → «Borrar» → «Aceptar», solo si existe,
// aunque el test haya fallado. Entra de nuevo como Administrador desde la portada: no estorba un diálogo abierto.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
});

test('test-007-alta-carmen', async ({ page }) => {
  const fecha = hoy();
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });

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
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes del 0.
    // Con una expresión regular Playwright no recorta los espacios de la celda: de ahí los \s* de los extremos.
    await expect(filaAdmin.getByRole('cell')).toHaveText([
      'Administrador',
      'Banco Mislata',
      ADMIN.dni,
      ADMIN.email,
      /^\s*\d{2}\/\d{2}\/\d{4}\s*$/,
    ]);
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Pulsar «Nuevo trabajador» → diálogo con sus cinco campos, «Cancelar» y «Guardar»', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await expect(dialogoNuevo.getByRole('heading', { level: 2, name: 'Nuevo trabajador' })).toBeVisible();
    for (const campo of ['Nombre', 'Apellidos', 'DNI', 'Email', 'Contraseña']) {
      await expect(dialogoNuevo.getByRole('textbox', { name: campo })).toBeVisible();
    }
    await expect(dialogoNuevo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('button', { name: 'Guardar' })).toBeVisible();
  });

  await test.step('Escribir los datos de Carmen y pulsar «Guardar» → se cierra el diálogo y sale su fila con la fecha de hoy', async () => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(CARMEN.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(CARMEN.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(CARMEN.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(CARMEN.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // Tras «Guardar»: POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a las filas.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fecha]);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores con el Administrador y Carmen', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fecha]);
  });
});
