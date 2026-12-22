import { test, expect } from '../fixtures';
import { ADMIN, esperarTablaCargada } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// No hay errores provocados: la validación de los campos vacíos es solo del front (ni 4xx ni console.error), así que
// no se declara ningún erroresEsperados.
// El test no crea nada (la app no da de alta a nadie con todo vacío), así que no lleva afterEach. «No se da de alta
// nadie» se comprueba, como dice el guion, comparando el número de filas antes (paso 4) y después (pasos 7 y 8) dentro
// del mismo test, no con un número fijo (los tests van en secuencia, workers: 1).

const MENSAJES = [
  'Escribe el nombre',
  'Escribe los apellidos',
  'Escribe el DNI',
  'Escribe el email',
  'Escribe la contraseña',
];
const CAMPOS = ['Nombre', 'Apellidos', 'DNI', 'Email', 'Contraseña'];

test('test-011-alta-vacia', async ({ page }) => {
  const filas = page.getByRole('row');
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const campo = (nombre: string) => dialogoNuevo.getByRole('textbox', { name: nombre });
  // Junto a «Contraseña» está el botón «Ver la contraseña»: no hace falta usarlo, el valor del textbox se lee igual.
  let filasAlEmpezar = 0;

  // La validación es solo del front: al pulsar «Guardar» no se hace ninguna petición a /api/Trabajador salvo el GET
  // del listado. Se observan (sin actuar sobre la app) las peticiones que salen del navegador.
  const postsTrabajador: string[] = [];
  page.on('request', (peticion) => {
    if (peticion.method() !== 'GET' && /\/api\/Trabajador/.test(peticion.url())) {
      postsTrabajador.push(`${peticion.method()} ${peticion.url()}`);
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

  await test.step('Pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla y el Administrador; se apunta el número de filas', async () => {
    await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes de contar.
    await expect(filaAdmin.getByRole('cell')).toHaveText([
      'Administrador',
      'Banco Mislata',
      ADMIN.dni,
      ADMIN.email,
      /.+/,
    ]);
    filasAlEmpezar = await filas.count();
    expect(filasAlEmpezar).toBeGreaterThanOrEqual(2);
  });

  await test.step('Pulsar «Nuevo trabajador» → diálogo con sus cinco campos vacíos, «Cancelar», «Guardar» y sin alert', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    // Al abrir el diálogo, el foco va a su botón «Cerrar», no al primer campo.
    await expect(dialogoNuevo).toBeVisible();
    await expect(dialogoNuevo.getByRole('heading', { level: 2, name: 'Nuevo trabajador' })).toBeVisible();
    for (const nombre of CAMPOS) {
      await expect(campo(nombre)).toBeVisible();
      await expect(campo(nombre)).toHaveValue('');
    }
    await expect(dialogoNuevo.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('button', { name: 'Guardar' })).toBeVisible();
    await expect(dialogoNuevo.getByRole('alert')).toHaveCount(0);
  });

  await test.step('Pulsar «Guardar» sin escribir nada → el diálogo sigue abierto, vacío, con los cinco mensajes', async () => {
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // El alert tiene su propio botón «Cerrar» (hay dos «Cerrar» en el diálogo): no se usa «Cerrar» sin acotar.
    const mensajes = dialogoNuevo.getByRole('alert').getByRole('listitem');
    await expect(mensajes).toHaveCount(5);
    // Cada listitem lleva delante «Error:» («Error: Escribe el nombre»): se comprueba con hasText, no con texto exacto.
    for (const texto of MENSAJES) {
      await expect(mensajes.filter({ hasText: texto })).toHaveCount(1);
    }
    await expect(dialogoNuevo).toBeVisible();
    for (const nombre of CAMPOS) {
      await expect(campo(nombre)).toHaveValue('');
    }
    // Validación solo del front: no ha salido ninguna petición (POST...) a /api/Trabajador.
    expect(postsTrabajador).toEqual([]);
  });

  await test.step('Pulsar «Cancelar» → se cierra el diálogo; está el Administrador y el mismo número de filas', async () => {
    await dialogoNuevo.getByRole('button', { name: 'Cancelar' }).click();
    // Con el diálogo abierto la tabla está aria-hidden: se espera a que se cierre antes de leer las filas.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaAdmin).toBeVisible();
    await expect(filas).toHaveCount(filasAlEmpezar);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores, con el Administrador y el mismo número de filas', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Trabajadores' })).toBeVisible();
    // Tras recargar la tabla se rellena después: se espera a la fila del Administrador antes de contar.
    await esperarTablaCargada(page);
    await expect(filas).toHaveCount(filasAlEmpezar);
    expect(postsTrabajador).toEqual([]);
  });
});
