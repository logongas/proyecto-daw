import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido: no hay errores esperados.
// La respuesta de GET /api/Trabajador no lleva la contraseña; la tabla tampoco la muestra.

const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};
const LUIS: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Martínez',
  dni: '23456789D',
  email: 'luis@bancomislata.es',
  contrasena: 'luis2026',
};

// La fecha de alta se muestra como dd/MM/yyyy (la API la da como yyyy-MM-dd). La de hoy se calcula con la hora
// local, como la del navegador: puede fallar si el test cruza la medianoche.
function hoy(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// Limpieza previa: si una ejecución anterior se cortó, quedan Carmen o Luis; se borran por la app antes de
// los pasos del guion, para que el paso 4 («no hay ninguna fila con 34567890V ni con 23456789D») sea cierto.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, LUIS.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): borra por la app a Carmen y a Luis, solo los que existan, aunque el test falle.
// Entra de nuevo como Administrador desde la portada: no estorba un diálogo que se haya quedado abierto.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, LUIS.dni]);
});

test('test-006-listado-trabajadores', async ({ page }) => {
  const fecha = hoy();
  const menu = page.getByRole('navigation', { name: 'Menú del panel' });
  const enlaceTrabajadores = menu.getByRole('link', { name: 'Trabajadores' });
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaLuis = page.getByRole('row').filter({ hasText: LUIS.dni });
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
    // En la portada hay otro botón «Entrar» (desactivado): aquí es el del formulario, por nombre exacto.
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' })).toBeVisible();
  });

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin Carmen ni Luis', async () => {
    await enlaceTrabajadores.click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes del 0.
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaLuis).toHaveCount(0);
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

  await test.step('Dar de alta a Carmen Soler → se cierra el diálogo y sale su fila con la fecha de hoy', async () => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(CARMEN.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(CARMEN.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(CARMEN.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(CARMEN.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // Tras «Guardar»: POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fecha]);
  });

  await test.step('Dar de alta a Luis Martínez → se cierra el diálogo y sale su fila con la fecha de hoy', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    await expect(dialogoNuevo).toBeVisible();
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(LUIS.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(LUIS.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(LUIS.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(LUIS.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(LUIS.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaLuis.getByRole('cell')).toHaveText([LUIS.nombre, LUIS.apellidos, LUIS.dni, LUIS.email, fecha]);
  });

  await test.step('Recargar y pulsar «Trabajadores» del menú → /panel/trabajadores con «Trabajadores»', async () => {
    await page.reload();
    await enlaceTrabajadores.click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await esperarTablaCargada(page);
  });

  await test.step('Ver el listado → ordenado por apellidos, con sus datos y sin contraseñas', async () => {
    // Orden relativo de las tres filas propias (no el total de filas): Banco Mislata, Martínez, Soler,
    // no el orden de alta (Carmen se dio de alta antes que Luis).
    await expect(page.getByRole('row').filter({ hasText: new RegExp(`${ADMIN.dni}|${LUIS.dni}|${CARMEN.dni}`) }))
      .toHaveText([new RegExp(ADMIN.dni), new RegExp(LUIS.dni), new RegExp(CARMEN.dni)]);
    // La fecha del Administrador es la del día en que se creó la base: solo se comprueba su formato. Con una
    // expresión regular Playwright no recorta los espacios del texto de la celda: de ahí los \s* de los extremos.
    await expect(filaAdmin.getByRole('cell')).toHaveText(['Administrador', 'Banco Mislata', ADMIN.dni, ADMIN.email, /^\s*\d{2}\/\d{2}\/\d{4}\s*$/]);
    await expect(filaLuis.getByRole('cell')).toHaveText([LUIS.nombre, LUIS.apellidos, LUIS.dni, LUIS.email, fecha]);
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fecha]);
    // Solo esas cinco columnas: ninguna «Contraseña», y las contraseñas no salen en la tabla.
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    await expect(page.getByRole('columnheader', { name: 'Contraseña' })).toHaveCount(0);
    const tabla = page.getByRole('table');
    await expect(tabla).not.toContainText(CARMEN.contrasena);
    await expect(tabla).not.toContainText(LUIS.contrasena);
  });
});
