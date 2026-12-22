import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (por DNI y por email), no el número total de filas.

// Error provocado: al guardar a Luis Gómez con el email repetido, el back responde 422 a POST /api/Trabajador y la
// consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)».
test.use({ erroresEsperados: [/422/] });

// Partida del escenario. La contraseña de Luis Martínez no la fija el escenario: «luis2026» (como en ESC-06).
const LUIS_MARTINEZ: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Martínez',
  dni: '23456789D',
  email: 'luis@bancomislata.es',
  contrasena: 'luis2026',
};
// El que se intenta dar de alta con el email repetido: no se llega a crear.
const LUIS_GOMEZ: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Gómez',
  dni: '45678901G',
  email: 'luis@bancomislata.es',
  contrasena: 'luisgomez1',
};

// La fecha de alta se muestra como dd/MM/yyyy. La de hoy se calcula con la hora local, como la del navegador:
// puede fallar si el test cruza la medianoche.
function hoy(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// El DNI y el email son fijos (los da el escenario, sin <timestamp>): si quedan restos de una ejecución anterior,
// el paso 4 fallaría. Se borran por la app antes (también Luis Gómez, por si un fallo de la app lo hubiera
// creado) y después del test.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS_MARTINEZ.dni, LUIS_GOMEZ.dni]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): fila de Luis Martínez → «Editar trabajador» → «Borrar» → «Aceptar», solo si
// existe, aunque el test haya fallado. Entra de nuevo como Administrador desde la portada: no estorba un diálogo
// «Nuevo trabajador» que se haya quedado abierto. Luis Gómez no se llega a crear, pero se borra si existiera.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS_MARTINEZ.dni, LUIS_GOMEZ.dni]);
});

test('test-008-alta-email-repetido', async ({ page }) => {
  const fecha = hoy();
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaMartinez = page.getByRole('row').filter({ hasText: LUIS_MARTINEZ.dni });
  const filaGomez = page.getByRole('row').filter({ hasText: LUIS_GOMEZ.dni });
  const filaApellidoGomez = page.getByRole('row').filter({ hasText: LUIS_GOMEZ.apellidos });
  const filaEmail = page.getByRole('row').filter({ hasText: LUIS_MARTINEZ.email });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const campo = (nombre: string) => dialogoNuevo.getByRole('textbox', { name: nombre });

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

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin ninguno de los dos Luis', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de los 0.
    await expect(filaAdmin).toBeVisible();
    await expect(filaEmail).toHaveCount(0);
    await expect(filaMartinez).toHaveCount(0);
    await expect(filaGomez).toHaveCount(0);
  });

  await test.step('Partida: dar de alta a Luis Martínez → se cierra el diálogo y sale su fila con la fecha de hoy', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    await expect(dialogoNuevo).toBeVisible();
    await campo('Nombre').fill(LUIS_MARTINEZ.nombre);
    await campo('Apellidos').fill(LUIS_MARTINEZ.apellidos);
    await campo('DNI').fill(LUIS_MARTINEZ.dni);
    await campo('Email').fill(LUIS_MARTINEZ.email);
    await campo('Contraseña').fill(LUIS_MARTINEZ.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // Tras «Guardar»: POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaMartinez.getByRole('cell')).toHaveText([
      LUIS_MARTINEZ.nombre,
      LUIS_MARTINEZ.apellidos,
      LUIS_MARTINEZ.dni,
      LUIS_MARTINEZ.email,
      fecha,
    ]);
  });

  await test.step('Pulsar «Nuevo trabajador» → diálogo con sus cinco campos vacíos, «Cancelar» y «Guardar»', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await expect(dialogoNuevo.getByRole('heading', { level: 2, name: 'Nuevo trabajador' })).toBeVisible();
    for (const nombre of ['Nombre', 'Apellidos', 'DNI', 'Email', 'Contraseña']) {
      await expect(campo(nombre)).toBeVisible();
      await expect(campo(nombre)).toHaveValue('');
    }
    await expect(dialogoNuevo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('button', { name: 'Guardar' })).toBeVisible();
  });

  await test.step('Escribir los datos de Luis Gómez con el email repetido y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «Ya hay un trabajador con ese email»', async () => {
    await campo('Nombre').fill(LUIS_GOMEZ.nombre);
    await campo('Apellidos').fill(LUIS_GOMEZ.apellidos);
    await campo('DNI').fill(LUIS_GOMEZ.dni);
    await campo('Email').fill(LUIS_GOMEZ.email);
    await campo('Contraseña').fill(LUIS_GOMEZ.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // El mensaje sale cuando vuelve el POST (422): se espera al alert. Su texto lleva delante «Error:», y el alert
    // tiene su propio botón «Cerrar» (hay dos «Cerrar» en el diálogo): se comprueba con hasText/toContainText.
    const mensaje = dialogoNuevo.getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese email' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('Ya hay un trabajador con ese email');
    await expect(dialogoNuevo).toBeVisible();
    await expect(campo('Nombre')).toHaveValue(LUIS_GOMEZ.nombre);
    await expect(campo('Apellidos')).toHaveValue(LUIS_GOMEZ.apellidos);
    await expect(campo('DNI')).toHaveValue(LUIS_GOMEZ.dni);
    await expect(campo('Email')).toHaveValue(LUIS_GOMEZ.email);
    await expect(campo('Contraseña')).toHaveValue(LUIS_GOMEZ.contrasena);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo, no hay Luis Gómez y Luis Martínez sigue igual', async () => {
    await dialogoNuevo.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaMartinez.getByRole('cell')).toHaveText([
      LUIS_MARTINEZ.nombre,
      LUIS_MARTINEZ.apellidos,
      LUIS_MARTINEZ.dni,
      LUIS_MARTINEZ.email,
      fecha,
    ]);
    await expect(filaApellidoGomez).toHaveCount(0);
    await expect(filaGomez).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue sin Luis Gómez y Luis Martínez es la única fila con su email', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de los 0.
    await esperarTablaCargada(page);
    await expect(filaMartinez.getByRole('cell')).toHaveText([
      LUIS_MARTINEZ.nombre,
      LUIS_MARTINEZ.apellidos,
      LUIS_MARTINEZ.dni,
      LUIS_MARTINEZ.email,
      fecha,
    ]);
    await expect(filaEmail).toHaveCount(1);
    await expect(filaApellidoGomez).toHaveCount(0);
    await expect(filaGomez).toHaveCount(0);
  });
});
