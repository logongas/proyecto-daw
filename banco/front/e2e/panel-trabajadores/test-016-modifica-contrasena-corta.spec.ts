import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (Carmen por su DNI), no el número total de filas.
// La validación de la contraseña corta la hace el front: no sale ningún PUT /api/Trabajador/<id>, ni errores en la
// consola ni respuestas 4xx/5xx. No hay errores provocados que declarar (sin erroresEsperados).

const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};
const CONTRASENA_CORTA = 'corta';

// El DNI y el email de Carmen son únicos y fijos (los da el escenario, sin <timestamp>): si quedan restos de una
// ejecución anterior, el paso 4 fallaría. Por eso se borra a Carmen por la app antes y después del test.
// borrarSiExisten borra las cookies y entra como Administrador desde la portada: vale aunque el test se haya
// quedado con la sesión de Carmen o con un diálogo abierto.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): entrar como Administrador → «Trabajadores» → fila de Carmen → «Editar trabajador» →
// «Borrar» → «Aceptar», solo si existe, aunque el test haya fallado.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
});

test('test-016-modifica-contrasena-corta', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Menú del panel' });
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const dialogoEditar = page.getByRole('dialog', { name: 'Editar trabajador' });
  const campoEditar = (nombre: string) => dialogoEditar.getByRole('textbox', { name: nombre });
  // Nombre exacto: sin exact, «Banco Mislata» también casa con «Panel de Banco Mislata».
  const tituloPortada = page.getByRole('heading', { level: 1, name: 'Banco Mislata', exact: true });
  const tituloEntrar = page.getByRole('heading', { level: 1, name: 'Entrar al panel' });
  const tituloPanel = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
  const tituloTrabajadores = page.getByRole('heading', { level: 1, name: 'Trabajadores' });
  const email = page.getByRole('textbox', { name: 'Email' });
  const contrasena = page.getByRole('textbox', { name: 'Contraseña' });
  // En la portada hay otro botón «Entrar»: aquí es el del formulario, por nombre exacto.
  const botonEntrar = page.getByRole('button', { name: 'Entrar', exact: true });
  // La cabecera no tiene rol de landmark: es el <mat-toolbar> que contiene el título (como en test-001 y test-013).
  // En ella sale solo el nombre del trabajador que ha entrado, sin rol: se localiza por su texto exacto.
  const cabecera = page.locator('mat-toolbar').filter({ has: tituloPanel });
  // Fecha de alta (dd/MM/yyyy) que muestra el listado tras el alta: no se compara con la de hoy, se anota y se
  // compara después de cancelar y de recargar.
  let fechaAlta = '';

  // La validación es solo del front: al pulsar «Guardar» con la contraseña corta no sale ningún PUT a
  // /api/Trabajador. Se observan (sin actuar sobre la app) las peticiones que salen del navegador.
  const putsTrabajador: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() === 'PUT' && /\/api\/Trabajador/.test(peticion.url())) {
      putsTrabajador.push(peticion.url());
    }
  });

  await test.step('Abrir la portada → «Banco Mislata» y el enlace «Acceso de trabajadores»', async () => {
    await page.goto('/');
    await expect(tituloPortada).toBeVisible();
    await expect(page.getByRole('link', { name: 'Acceso de trabajadores' })).toBeVisible();
  });

  await test.step('Pulsar «Acceso de trabajadores» → /entrar con «Entrar al panel»', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await expect(tituloEntrar).toBeVisible();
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

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin Carmen', async () => {
    await menu.getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes del 0.
    await expect(page.getByRole('row').filter({ hasText: ADMIN.dni })).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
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

  await test.step('Partida: escribir los datos de Carmen y pulsar «Guardar» → se cierra el diálogo y sale su fila con la fecha de alta', async () => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(CARMEN.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(CARMEN.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(CARMEN.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(CARMEN.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    // Con una expresión regular Playwright no recorta los espacios de la celda: de ahí los \s* de los extremos.
    await expect(filaCarmen.getByRole('cell')).toHaveText([
      CARMEN.nombre,
      CARMEN.apellidos,
      CARMEN.dni,
      CARMEN.email,
      /^\s*\d{2}\/\d{2}\/\d{4}\s*$/,
    ]);
    fechaAlta = (await filaCarmen.getByRole('cell').nth(4).innerText()).trim(); // la 5.ª celda es «Fecha de alta»
  });

  await test.step('Pulsar la fila de Carmen → «Editar trabajador» con sus datos, la fecha de alta y la contraseña vacía', async () => {
    await filaCarmen.click();
    // Al pulsar la fila: GET /api/Trabajador/<id>. El foco va al botón «Cerrar» del diálogo.
    await expect(dialogoEditar).toBeVisible();
    await expect(dialogoEditar.getByRole('heading', { level: 2, name: 'Editar trabajador' })).toBeVisible();
    await expect(dialogoEditar.getByRole('term')).toHaveText('Fecha de alta');
    await expect(dialogoEditar.getByRole('definition')).toHaveText(fechaAlta);
    await expect(campoEditar('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campoEditar('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campoEditar('DNI')).toHaveValue(CARMEN.dni);
    await expect(campoEditar('Email')).toHaveValue(CARMEN.email);
    // La contraseña no se ve en el listado ni en el diálogo (sale siempre vacía).
    await expect(campoEditar('Contraseña')).toHaveValue('');
    await expect(dialogoEditar.getByText('Déjala vacía para no cambiarla')).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Guardar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Borrar' })).toBeVisible();
  });

  await test.step('Escribir «corta» en «Contraseña» y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «La contraseña debe tener al menos 8 caracteres»', async () => {
    await campoEditar('Contraseña').fill(CONTRASENA_CORTA);
    await dialogoEditar.getByRole('button', { name: 'Guardar' }).click();
    // El texto del mensaje lleva delante «Error:», y el alert tiene su propio botón «Cerrar» (hay dos «Cerrar» en el
    // diálogo): se comprueba con hasText/toContainText, no con texto exacto.
    const mensaje = dialogoEditar.getByRole('alert').filter({ hasText: 'La contraseña debe tener al menos 8 caracteres' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('La contraseña debe tener al menos 8 caracteres');
    await expect(dialogoEditar).toBeVisible();
    await expect(campoEditar('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campoEditar('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campoEditar('DNI')).toHaveValue(CARMEN.dni);
    await expect(campoEditar('Email')).toHaveValue(CARMEN.email);
    await expect(campoEditar('Contraseña')).toHaveValue(CONTRASENA_CORTA);
    // Validación solo del front: no ha salido ningún PUT a /api/Trabajador.
    expect(putsTrabajador).toEqual([]);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo y la fila de Carmen sigue igual', async () => {
    await dialogoEditar.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer la fila.
    await expect(dialogoEditar).toBeHidden();
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fechaAlta]);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores con Carmen igual y la misma fecha', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    // La tabla se rellena después de cargar: toHaveText espera a la fila de Carmen.
    await expect(filaCarmen.getByRole('cell')).toHaveText([CARMEN.nombre, CARMEN.apellidos, CARMEN.dni, CARMEN.email, fechaAlta]);
  });

  await test.step('Pulsar «Salir» del menú lateral → portada (/) con «Banco Mislata»', async () => {
    // «Salir» hace DELETE /api/Sesion y lleva a la portada.
    await menu.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(tituloPortada).toBeVisible();
  });

  await test.step('Entrar como Carmen con «carmen2026» → /panel con «Carmen» en la cabecera (la contraseña no ha cambiado)', async () => {
    await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
    await expect(page).toHaveURL(/\/entrar$/);
    await email.fill(CARMEN.email);
    await contrasena.fill(CARMEN.contrasena);
    await botonEntrar.click();
    // «Entrar» hace POST /api/Sesion (200).
    await expect(page).toHaveURL(/\/panel$/);
    await expect(tituloPanel).toBeVisible();
    await expect(cabecera).toHaveCount(1);
    await expect(cabecera.getByText(CARMEN.nombre, { exact: true })).toBeVisible();
    // Nada de lo hecho ha enviado un PUT: la contraseña de Carmen sigue siendo la de la partida.
    expect(putsTrabajador).toEqual([]);
  });
});
