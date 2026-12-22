import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, esperarTablaCargada, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Solo se comprueban las filas propias (Administrador por su DNI y la ausencia de Carmen), no el número total de filas.
// No hay errores provocados: la validación de la contraseña es solo del front (ni 4xx ni console.error), así que no se
// declara ningún erroresEsperados.

// Los valores los fija el escenario (sin <timestamp>).
const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen',
};

// Partida «Solo existe el Administrador»: si una ejecución anterior (u otro test) dejó a Carmen, el paso 4 fallaría.
// Se borra por la app antes del test.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
  await page.context().clearCookies();
});

// La app no da de alta a Carmen, así que normalmente no hay nada que limpiar. Si por un fallo se hubiera creado:
// fila de «34567890V» → «Editar trabajador» → «Borrar» → «Aceptar», solo si existe (Notes del guion).
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni]);
});

test('test-010-alta-contrasena-corta', async ({ page }) => {
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaDni = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaApellidos = page.getByRole('row').filter({ hasText: CARMEN.apellidos });
  const filaCarmen = page.getByRole('row').filter({ hasText: /carmen/i });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const campo = (nombre: string) => dialogoNuevo.getByRole('textbox', { name: nombre });
  // Junto a «Contraseña» está el botón «Ver la contraseña»: no hace falta usarlo, el valor del textbox se lee igual.

  // La validación es solo del front: al pulsar «Guardar» no se hace ningún POST a /api/Trabajador. Se observan
  // (sin actuar sobre la app) las peticiones que salen del navegador.
  const postsTrabajador: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() === 'POST' && /\/api\/Trabajador/.test(peticion.url())) {
      postsTrabajador.push(peticion.url());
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
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de los 0.
    await expect(filaAdmin.getByRole('cell')).toHaveText([
      'Administrador',
      'Banco Mislata',
      ADMIN.dni,
      ADMIN.email,
      /.+/,
    ]);
    await expect(filaDni).toHaveCount(0);
    await expect(filaApellidos).toHaveCount(0);
    await expect(filaCarmen).toHaveCount(0);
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

  await test.step('Escribir los datos de Carmen con la contraseña «carmen» y pulsar «Guardar» → el diálogo sigue abierto con lo escrito y «La contraseña debe tener al menos 8 caracteres»', async () => {
    await campo('Nombre').fill(CARMEN.nombre);
    await campo('Apellidos').fill(CARMEN.apellidos);
    await campo('DNI').fill(CARMEN.dni);
    await campo('Email').fill(CARMEN.email);
    await campo('Contraseña').fill(CARMEN.contrasena);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // El texto del mensaje lleva delante «Error:», y el alert tiene su propio botón «Cerrar» (hay dos «Cerrar» en el
    // diálogo): se comprueba con hasText/toContainText, no con texto exacto.
    const mensaje = dialogoNuevo.getByRole('alert').filter({ hasText: 'La contraseña debe tener al menos 8 caracteres' });
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('La contraseña debe tener al menos 8 caracteres');
    await expect(dialogoNuevo).toBeVisible();
    await expect(campo('Nombre')).toHaveValue(CARMEN.nombre);
    await expect(campo('Apellidos')).toHaveValue(CARMEN.apellidos);
    await expect(campo('DNI')).toHaveValue(CARMEN.dni);
    await expect(campo('Email')).toHaveValue(CARMEN.email);
    await expect(campo('Contraseña')).toHaveValue(CARMEN.contrasena);
    // Validación solo del front: no ha salido ningún POST a /api/Trabajador.
    expect(postsTrabajador).toEqual([]);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo, está el Administrador y no hay ninguna Carmen Soler', async () => {
    await dialogoNuevo.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaAdmin).toBeVisible();
    await expect(filaDni).toHaveCount(0);
    await expect(filaApellidos).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores, con el Administrador y sin Carmen Soler', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de los 0.
    await esperarTablaCargada(page);
    await expect(filaDni).toHaveCount(0);
    await expect(filaApellidos).toHaveCount(0);
  });
});
