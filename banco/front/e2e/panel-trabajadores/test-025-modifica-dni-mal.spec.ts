import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (Carmen, por su DNI y por su email), no el número total de filas.
// La validación del DNI mal escrito la hace el front: no sale ningún PUT /api/Trabajador/<id>, ni errores en la
// consola ni respuestas 4xx/5xx. No hay errores provocados que declarar (sin erroresEsperados).

// Partida del escenario. El email y la contraseña de Carmen no los fija el escenario: se usan los de los demás.
const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};
// Le falta el 0 antes de la V. No es subcadena de «34567890V», pero «3456789» sí lo es: se comprueba con la celda
// exacta, no con subcadenas cortas.
const DNI_MAL = '3456789V';

// Con una expresión regular Playwright no recorta los espacios de la celda: de ahí los \s* de los extremos.
const FECHA = /^\s*\d{2}\/\d{2}\/\d{4}\s*$/;

// El DNI y el email de Carmen son únicos y fijos (los da el escenario, sin <timestamp>): si quedan restos de una
// ejecución anterior, el paso 4 fallaría. Por eso se borra a Carmen por la app antes y después del test.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): entrar como Administrador → «Trabajadores» → fila de Carmen → «Editar trabajador» →
// «Borrar» → «Aceptar», solo si existe, aunque el test haya fallado. Entra de nuevo desde la portada: no
// estorba un diálogo «Editar trabajador» que se haya quedado abierto.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
});

test('test-025-modifica-dni-mal', async ({ page }) => {
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  // Tras el error, la fila de Carmen se busca por su email, que no cambia en el escenario.
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const filaDniMal = page.getByRole('row').filter({ has: page.getByRole('cell', { name: DNI_MAL, exact: true }) });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const dialogoEditar = page.getByRole('dialog', { name: 'Editar trabajador' });
  const campoEditar = (nombre: string) => dialogoEditar.getByRole('textbox', { name: nombre });
  const tituloTrabajadores = page.getByRole('heading', { level: 1, name: 'Trabajadores' });

  // La validación es solo del front: al pulsar «Guardar» con el DNI mal escrito no sale ningún PUT a
  // /api/Trabajador. Se observan (sin actuar sobre la app) las peticiones que salen del navegador.
  const putsTrabajador: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() === 'PUT' && /\/api\/Trabajador/.test(peticion.url())) {
      putsTrabajador.push(peticion.url());
    }
  });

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

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin Carmen ni «3456789V»', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de los 0.
    // Así además el primer clic en «Nuevo trabajador» abre el diálogo (con la tabla cargándose puede no abrirlo).
    await esperarTablaCargada(page);
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaDniMal).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Partida: dar de alta a Carmen Soler → se cierra el diálogo y sale su fila con la fecha de alta', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(CARMEN.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(CARMEN.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(CARMEN.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(CARMEN.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, FECHA]);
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

  await test.step('Cambiar «DNI» a «3456789V» y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «El DNI no es válido»', async () => {
    await campoEditar('DNI').fill(DNI_MAL);
    await dialogoEditar.getByRole('button', { name: 'Guardar' }).click();
    // No hay PUT que esperar (lo valida el front): se espera al alert. Su texto lleva delante «Error:», y el alert
    // tiene su propio botón «Cerrar» (hay dos «Cerrar» en el diálogo): se comprueba con hasText/toContainText.
    const mensaje = dialogoEditar.getByRole('alert').filter({ hasText: 'El DNI no es válido' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('El DNI no es válido');
    await expect(dialogoEditar).toBeVisible();
    await expect(campoEditar('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campoEditar('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campoEditar('DNI')).toHaveValue(DNI_MAL);
    await expect(campoEditar('Email')).toHaveValue(CARMEN.email);
    // Validación solo del front: no ha salido ningún PUT a /api/Trabajador.
    expect(putsTrabajador).toEqual([]);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo; Carmen sigue con «34567890V» y no hay fila con «3456789V»', async () => {
    await dialogoEditar.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoEditar).toBeHidden();
    await expect(filaEmailCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, FECHA]);
    await expect(filaDniMal).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores y Carmen sigue con su DNI', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    // Tras recargar la tabla se rellena después: toHaveText espera a la fila de Carmen.
    await expect(filaEmailCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, FECHA]);
  });
});
