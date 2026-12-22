import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid (comprobado en «Borrar»): se localizan por rol y nombre.
// Solo se comprueban las filas propias (Luis por su DNI y el Administrador), no el número total de filas.
// Error provocado: en el paso 12, el DELETE /api/Trabajador/<id> responde 422 y la consola muestra
// «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)».
test.use({ erroresEsperados: [/422/] });

const LUIS: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Martínez',
  dni: '23456789D',
  email: 'luis@bancomislata.es',
  contrasena: 'luis2026',
};

// El DNI, el email y la contraseña de Luis los fija el escenario (sin <timestamp>): si quedan restos de una ejecución
// anterior, el paso 4 fallaría. Por eso se borra a Luis por la app antes y después del test.
// El test acaba con la sesión de Luis (y puede que con un diálogo abierto): borrarSiExisten borra las cookies
// y entra como Administrador desde la portada, así que no hace falta pulsar «Salir» antes.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): entrar como Administrador → «Trabajadores» → fila de Luis → «Editar trabajador» →
// «Borrar» → «Aceptar» (DELETE 200), solo si existe, aunque el test haya fallado.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS.dni]);
});

test('test-020-borra-a-si-mismo', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Menú del panel' });
  const filaLuis = page.getByRole('row').filter({ hasText: LUIS.dni });
  const filaEmailLuis = page.getByRole('row').filter({ hasText: LUIS.email });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const dialogoEditar = page.getByRole('dialog', { name: 'Editar trabajador' });
  const confirmacion = page.getByRole('alertdialog', { name: '¿Borrar a Luis Martínez?' });
  // Nombre exacto: sin exact, «Banco Mislata» también casa con «Panel de Banco Mislata».
  const tituloPortada = page.getByRole('heading', { level: 1, name: 'Banco Mislata', exact: true });
  const tituloPanel = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
  const tituloTrabajadores = page.getByRole('heading', { level: 1, name: 'Trabajadores' });
  const email = page.getByRole('textbox', { name: 'Email' });
  const contrasena = page.getByRole('textbox', { name: 'Contraseña' });
  // En la portada hay otro botón «Entrar»: aquí es el del formulario, por nombre exacto.
  const botonEntrar = page.getByRole('button', { name: 'Entrar', exact: true });
  // La cabecera no tiene rol de landmark: es el <mat-toolbar> que contiene el título (como en test-013 y test-014).
  // En ella sale solo el nombre del trabajador que ha entrado, sin rol: se localiza por su texto exacto.
  const cabecera = page.locator('mat-toolbar').filter({ has: tituloPanel });
  // Los mensajes del diálogo son un div role="alert" con un botón «Cerrar» y una lista; el elemento dice
  // «Error: No puedes borrarte a ti mismo». Validado en playwright-cli: 1 elemento.
  const mensajeBorrado = dialogoEditar.getByRole('alert').filter({ hasText: 'No puedes borrarte a ti mismo' });

  await test.step('Abrir la portada → «Banco Mislata» y el enlace «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(tituloPortada).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel»', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar al panel' })).toBeVisible();
  });

  await test.step('Entrar como Administrador → /panel con «Panel de Banco Mislata» y «Administrador» en la cabecera', async () => {
    await email.fill(ADMIN.email);
    await contrasena.fill(ADMIN.contrasena);
    await botonEntrar.click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(tituloPanel).toBeVisible();
    await expect(cabecera).toHaveCount(1);
    await expect(cabecera.getByText('Administrador', { exact: true })).toBeVisible();
  });

  await test.step('Partida: pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin Luis', async () => {
    await menu.getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes del 0.
    await expect(page.getByRole('row').filter({ hasText: ADMIN.dni })).toBeVisible();
    await expect(filaLuis).toHaveCount(0);
    await expect(filaEmailLuis).toHaveCount(0);
  });

  await test.step('Partida: pulsar «Nuevo trabajador» → diálogo con sus cinco campos, «Cancelar» y «Guardar»', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    for (const campo of ['Nombre', 'Apellidos', 'DNI', 'Email', 'Contraseña']) {
      await expect(dialogoNuevo.getByRole('textbox', { name: campo })).toBeVisible();
    }
    await expect(dialogoNuevo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('button', { name: 'Guardar' })).toBeVisible();
  });

  await test.step('Partida: escribir los datos de Luis y pulsar «Guardar» → se cierra el diálogo y sale su fila', async () => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(LUIS.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(LUIS.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(LUIS.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(LUIS.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(LUIS.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaLuis.getByRole('cell').nth(0)).toHaveText(LUIS.nombre);
    await expect(filaLuis.getByRole('cell').nth(1)).toHaveText(LUIS.apellidos);
    await expect(filaLuis.getByRole('cell').nth(2)).toHaveText(LUIS.dni);
    await expect(filaLuis.getByRole('cell').nth(3)).toHaveText(LUIS.email);
  });

  await test.step('Partida: pulsar «Salir» del menú lateral → portada (/) con «Banco Mislata»', async () => {
    // «Salir» hace DELETE /api/Sesion y lleva a la portada.
    await menu.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(tituloPortada).toBeVisible();
  });

  await test.step('Partida: entrar como Luis → /panel con «Panel de Banco Mislata» y «Luis» en la cabecera', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await email.fill(LUIS.email);
    await contrasena.fill(LUIS.contrasena);
    await botonEntrar.click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(tituloPanel).toBeVisible();
    await expect(cabecera).toHaveCount(1);
    await expect(cabecera.getByText(LUIS.nombre, { exact: true })).toBeVisible();
  });

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la fila de Luis', async () => {
    await menu.getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(filaLuis).toBeVisible();
  });

  await test.step('Pulsar la fila de Luis → «Editar trabajador» con sus datos y «Cancelar», «Guardar» y «Borrar»', async () => {
    await filaLuis.click();
    // Al pulsar la fila: GET /api/Trabajador/<id>. El foco va al botón «Cerrar» del diálogo.
    await expect(dialogoEditar).toBeVisible();
    await expect(dialogoEditar.getByRole('heading', { level: 2, name: 'Editar trabajador' })).toBeVisible();
    await expect(dialogoEditar.getByRole('textbox', { name: 'Nombre' })).toHaveValue(LUIS.nombre);
    await expect(dialogoEditar.getByRole('textbox', { name: 'Apellidos' })).toHaveValue(LUIS.apellidos);
    await expect(dialogoEditar.getByRole('textbox', { name: 'DNI' })).toHaveValue(LUIS.dni);
    await expect(dialogoEditar.getByRole('textbox', { name: 'Email' })).toHaveValue(LUIS.email);
    await expect(dialogoEditar.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Guardar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Borrar' })).toBeVisible();
  });

  await test.step('Pulsar «Borrar» → confirmación «¿Borrar a Luis Martínez?» con su texto, «Cancelar» y «Aceptar»', async () => {
    await dialogoEditar.getByRole('button', { name: 'Borrar' }).click();
    // En la confirmación el foco va al propio alertdialog.
    await expect(confirmacion).toBeVisible();
    await expect(confirmacion.getByRole('heading', { level: 2, name: '¿Borrar a Luis Martínez?' })).toBeVisible();
    await expect(confirmacion.getByText('Se borrará el trabajador. Esto no se puede deshacer.')).toBeVisible();
    await expect(confirmacion.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(confirmacion.getByRole('button', { name: 'Aceptar' })).toBeVisible();
  });

  await test.step('Pulsar «Aceptar» → se cierra la confirmación y «Editar trabajador» sigue con «No puedes borrarte a ti mismo»', async () => {
    await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
    // «Aceptar» hace DELETE /api/Trabajador/<id>, que responde 422 (error esperado): se espera al alert antes de seguir.
    // Tras el error, el foco vuelve a «Borrar».
    await expect(mensajeBorrado).toBeVisible();
    await expect(mensajeBorrado.getByRole('listitem')).toHaveText(/Error:\s*No puedes borrarte a ti mismo/);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(dialogoEditar).toBeVisible();
    await expect(dialogoEditar.getByRole('textbox', { name: 'Nombre' })).toHaveValue(LUIS.nombre);
    await expect(dialogoEditar.getByRole('textbox', { name: 'DNI' })).toHaveValue(LUIS.dni);
  });

  await test.step('Pulsar «Cancelar» de «Editar trabajador» → se cierra y la fila de Luis sigue', async () => {
    await dialogoEditar.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: primero se espera a que se cierre.
    await expect(dialogoEditar).toBeHidden();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(filaLuis).toBeVisible();
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores, conectado como Luis y con su fila', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(cabecera.getByText(LUIS.nombre, { exact: true })).toBeVisible();
    // La tabla se rellena después de cargar: toHaveText espera a la fila de Luis.
    await expect(filaLuis.getByRole('cell').nth(0)).toHaveText(LUIS.nombre);
    await expect(filaLuis.getByRole('cell').nth(1)).toHaveText(LUIS.apellidos);
    await expect(filaLuis.getByRole('cell').nth(2)).toHaveText(LUIS.dni);
    await expect(filaLuis.getByRole('cell').nth(3)).toHaveText(LUIS.email);
  });
});
