import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (por DNI, apellidos y email), no el número total de filas.

// Error provocado: al guardar a Carmen con el DNI repetido, el back responde 422 a POST /api/Trabajador y la
// consola muestra «Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)».
test.use({ erroresEsperados: [/422/] });

// Partida del escenario. La contraseña y el email de Luis Martínez no los fija el escenario: «luis2026» y
// «luis@bancomislata.es» (distinto del de Carmen, para que lo único repetido sea el DNI).
const LUIS_MARTINEZ: DatosTrabajador = {
  nombre: 'Luis',
  apellidos: 'Martínez',
  dni: '23456789D',
  email: 'luis@bancomislata.es',
  contrasena: 'luis2026',
};
// La que se intenta dar de alta con el DNI de Luis Martínez: no se llega a crear.
const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: LUIS_MARTINEZ.dni,
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};

// La fecha de alta se muestra como dd/MM/yyyy. La de hoy se calcula con la hora local, como la del navegador:
// puede fallar si el test cruza la medianoche.
function hoy(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

// El DNI y los emails son fijos (los da el escenario, sin <timestamp>): si quedan restos de una ejecución anterior
// (u otro test dejó a una Carmen con el mismo email), el paso 4 fallaría. Se borran por la app antes y después.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS_MARTINEZ.dni, LUIS_MARTINEZ.email, CARMEN.email]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): fila de Luis Martínez → «Editar trabajador» → «Borrar» → «Aceptar», solo si
// existe, aunque el test haya fallado. Entra de nuevo como Administrador desde la portada: no estorba un diálogo
// «Nuevo trabajador» que se haya quedado abierto. Carmen no se llega a crear, pero se borra si existiera.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [LUIS_MARTINEZ.dni, LUIS_MARTINEZ.email, CARMEN.email]);
});

test('test-023-alta-dni-repetido', async ({ page }) => {
  const fecha = hoy();
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaDni = page.getByRole('row').filter({ hasText: LUIS_MARTINEZ.dni });
  const filaEmailLuis = page.getByRole('row').filter({ hasText: LUIS_MARTINEZ.email });
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const filaSoler = page.getByRole('row').filter({ hasText: CARMEN.apellidos });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const campo = (nombre: string) => dialogoNuevo.getByRole('textbox', { name: nombre });
  const celdasLuis = [LUIS_MARTINEZ.nombre, LUIS_MARTINEZ.apellidos, LUIS_MARTINEZ.dni, LUIS_MARTINEZ.email, fecha];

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

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y sin «23456789D» ni los emails de Luis y Carmen', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de los 0.
    await expect(filaAdmin).toBeVisible();
    await expect(filaDni).toHaveCount(0);
    await expect(filaEmailLuis).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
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
    await expect(filaDni.getByRole('cell')).toHaveText(celdasLuis);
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

  await test.step('Escribir los datos de Carmen Soler con el DNI «23456789D» y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «Ya hay un trabajador con ese DNI»', async () => {
    await campo('Nombre').fill(CARMEN.nombre);
    await campo('Apellidos').fill(CARMEN.apellidos);
    await campo('DNI').fill(CARMEN.dni);
    await campo('Email').fill(CARMEN.email);
    await campo('Contraseña').fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // El mensaje sale cuando vuelve el POST (422): se espera al alert. Su texto lleva delante «Error:», y el alert
    // tiene su propio botón «Cerrar» (hay dos «Cerrar» en el diálogo): se comprueba con hasText/toContainText.
    const mensaje = dialogoNuevo.getByRole('alert').filter({ hasText: 'Ya hay un trabajador con ese DNI' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('Ya hay un trabajador con ese DNI');
    await expect(dialogoNuevo).toBeVisible();
    await expect(campo('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campo('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campo('DNI')).toHaveValue(CARMEN.dni);
    await expect(campo('Email')).toHaveValue(CARMEN.email);
    await expect(campo('Contraseña')).toHaveValue(CARMEN.contrasena);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo, no hay Carmen Soler y la fila de «23456789D» sigue siendo Luis Martínez', async () => {
    await dialogoNuevo.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaDni.getByRole('cell')).toHaveText(celdasLuis);
    await expect(filaSoler).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue sin Carmen Soler y Luis Martínez es la única fila con «23456789D»', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de los 0.
    await esperarTablaCargada(page);
    await expect(filaDni.getByRole('cell')).toHaveText(celdasLuis);
    await expect(filaDni).toHaveCount(1);
    await expect(filaSoler).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });
});
