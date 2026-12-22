import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (Luis y Carmen, por DNI y por email), no el número total de filas.

// Error provocado: en el paso 8, el PUT /api/Trabajador/<id> con el DNI de Luis responde 422 y la consola muestra
// «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)».
test.use({ erroresEsperados: [/422/] });

// Partida del escenario. Los emails y contraseñas de Luis y Carmen no los fija el escenario: se usan los de los demás
// escenarios, distintos entre sí para que lo único repetido sea el DNI.
const LUIS: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Martínez',
  dni: '23456789D',
  email: 'luis@bancomislata.es',
  contrasena: 'luis2026',
};
const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};

// Con una expresión regular Playwright no recorta los espacios de la celda: de ahí los \s* de los extremos.
const FECHA = /^\s*\d{2}\/\d{2}\/\d{4}\s*$/;

// El DNI y el email son únicos y fijos (los da el escenario, sin <timestamp>): si quedan restos de una ejecución
// anterior, el paso 4 fallaría. Por eso se borra a Carmen y a Luis por la app antes y después del test.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, LUIS.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): entrar como Administrador → «Trabajadores» → fila → «Editar trabajador» →
// «Borrar» → «Aceptar», para Carmen y Luis, solo si existen, aunque el test haya fallado. Entra de nuevo desde
// la portada: no estorba un diálogo «Editar trabajador» que se haya quedado abierto.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, LUIS.dni]);
});

test('test-024-modifica-dni-repetido', async ({ page }) => {
  const filaLuis = page.getByRole('row').filter({ hasText: LUIS.dni });
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaEmailLuis = page.getByRole('row').filter({ hasText: LUIS.email });
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const dialogoEditar = page.getByRole('dialog', { name: 'Editar trabajador' });
  const campoEditar = (nombre: string) => dialogoEditar.getByRole('textbox', { name: nombre });

  async function altaPartida(datos: DatosTrabajador): Promise<void> {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(datos.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(datos.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(datos.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(datos.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(datos.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(page.getByRole('row').filter({ hasText: datos.dni }).getByRole('cell')).toHaveText([
      datos.nombre,
      datos.apellidos,
      datos.dni,
      datos.email,
      FECHA,
    ]);
  }

  await test.step('Abrir la portada → «Banco Mislata» y el enlace «Acceso de trabajadores»', async () => {
    await page.goto('/');
    // Nombre exacto: sin exact, «Banco Mislata» también casa con «Panel de Banco Mislata».
    await expect(page.getByRole('heading', { level: 1, name: 'Banco Mislata', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel»', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar al panel' })).toBeVisible();
  });

  await test.step('Entrar como Administrador → /panel con «Panel de Banco Mislata» y «Administrador» en la cabecera', async () => {
    await page.getByRole('textbox', { name: 'Email' }).fill(ADMIN.email);
    await page.getByRole('textbox', { name: 'Contraseña' }).fill(ADMIN.contrasena);
    // En la portada hay otro botón «Entrar»: aquí es el del formulario, por nombre exacto.
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(/\/panel$/);
    const tituloPanel = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
    await expect(tituloPanel).toBeVisible();
    // La cabecera no tiene rol de landmark: es el <mat-toolbar> que contiene el título (como en test-001 y test-013).
    const cabecera = page.locator('mat-toolbar').filter({ has: tituloPanel });
    await expect(cabecera.getByText('Administrador', { exact: true })).toBeVisible();
  });

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin Luis ni Carmen', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de los 0.
    await esperarTablaCargada(page);
    await expect(filaLuis).toHaveCount(0);
    await expect(filaEmailLuis).toHaveCount(0);
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Partida: dar de alta a Luis Martínez → se cierra el diálogo y sale su fila con la fecha de alta', async () => {
    await altaPartida(LUIS);
  });

  await test.step('Partida: dar de alta a Carmen Soler → se cierra el diálogo y sale su fila con la fecha de alta', async () => {
    await altaPartida(CARMEN);
  });

  await test.step('Pulsar la fila de Carmen → «Editar trabajador» con sus datos, la fecha de alta y la contraseña vacía', async () => {
    await filaCarmen.click();
    // Al pulsar la fila: GET /api/Trabajador/<id>. El foco va al botón «Cerrar» del diálogo.
    await expect(dialogoEditar).toBeVisible();
    await expect(dialogoEditar.getByRole('heading', { level: 2, name: 'Editar trabajador' })).toBeVisible();
    await expect(dialogoEditar.getByRole('term')).toHaveText('Fecha de alta');
    await expect(dialogoEditar.getByRole('definition')).toHaveText(FECHA);
    await expect(campoEditar('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campoEditar('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campoEditar('DNI')).toHaveValue(CARMEN.dni);
    await expect(campoEditar('Email')).toHaveValue(CARMEN.email);
    await expect(campoEditar('Contraseña')).toHaveValue('');
    await expect(dialogoEditar.getByText('Déjala vacía para no cambiarla')).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Guardar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Borrar' })).toBeVisible();
  });

  await test.step('Cambiar «DNI» al de Luis y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «Ya hay un trabajador con ese DNI»', async () => {
    await campoEditar('DNI').fill(LUIS.dni);
    await dialogoEditar.getByRole('button', { name: 'Guardar' }).click();
    // El mensaje sale cuando vuelve el PUT (422): se espera al alert. Su texto lleva delante «Error:», y el alert
    // tiene su propio botón «Cerrar» (hay dos «Cerrar» en el diálogo): se comprueba con hasText/toContainText.
    const mensaje = dialogoEditar.getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese DNI' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('Ya hay un trabajador con ese DNI');
    await expect(dialogoEditar).toBeVisible();
    await expect(campoEditar('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campoEditar('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campoEditar('DNI')).toHaveValue(LUIS.dni);
    await expect(campoEditar('Email')).toHaveValue(CARMEN.email);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo; Carmen sigue con su DNI y Luis igual', async () => {
    await dialogoEditar.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoEditar).toBeHidden();
    // La fila de Carmen se busca por su email, que no cambia en el escenario.
    await expect(filaEmailCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, FECHA]);
    await expect(filaEmailLuis.getByRole('cell')).toHaveText([LUIS.nombre, LUIS.apellidos, LUIS.dni, LUIS.email, FECHA]);
  });

  await test.step('Recargar la página → Carmen sigue con su DNI y Luis es la única fila con «23456789D»', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de contar filas.
    await esperarTablaCargada(page);
    await expect(filaEmailCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, FECHA]);
    await expect(filaLuis.getByRole('cell')).toHaveText([LUIS.nombre, LUIS.apellidos, LUIS.dni, LUIS.email, FECHA]);
    await expect(filaLuis).toHaveCount(1);
  });
});
