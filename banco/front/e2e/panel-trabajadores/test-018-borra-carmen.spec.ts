import { test, expect } from '../fixtures';
import { ADMIN, borrarSiExisten, type DatosTrabajador } from './trabajadores.helper';

// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido: no hay errores esperados.
// Solo se comprueban las filas propias (Administrador, Carmen y el otro trabajador por su DNI, y el email de Carmen),
// no el número total de filas.

const CARMEN: DatosTrabajador = {
  nombre: 'Carmen',
  apellidos: 'Soler',
  dni: '34567890V',
  email: 'carmen@bancomislata.es',
  contrasena: 'carmen2026',
};

// El otro trabajador se da de alta con el email exacto de Carmen (es lo que se prueba); su DNI 45678901G es válido
// y distinto del de Carmen. El nombre lleva <timestamp>.
const DNI_OTRO = '45678901G';

// El DNI y el email de Carmen son únicos y fijos (los da el escenario, sin <timestamp>): si quedan restos de una
// ejecución anterior (Carmen o el otro trabajador con su email), el paso 4 fallaría. Por eso se borra por la app
// a los dos antes y después del test. borrarSiExisten borra las cookies y entra como Administrador desde la
// portada: vale aunque el test se haya quedado con un diálogo abierto.
test.beforeEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, DNI_OTRO]);
  await page.context().clearCookies();
});

// Limpieza (Notes del guion): por cada fila con «34567890V» o «45678901G» que exista: fila → «Editar trabajador» →
// «Borrar» → «Aceptar». Aunque el test haya fallado, para que la base quede solo con el Administrador.
test.afterEach(async ({ page }) => {
  await borrarSiExisten(page, [CARMEN.dni, DNI_OTRO]);
});

test('test-018-borra-carmen', async ({ page }) => {
  const otro: DatosTrabajador = {
    nombre: `Otra ${Date.now()}`,
    apellidos: 'Prueba',
    dni: DNI_OTRO,
    email: CARMEN.email,
    contrasena: 'otra2026',
  };
  const menu = page.getByRole('navigation', { name: 'Menú del panel' });
  const tituloTrabajadores = page.getByRole('heading', { level: 1, name: 'Trabajadores' });
  const filaAdmin = page.getByRole('row').filter({ hasText: ADMIN.dni });
  const filaCarmen = page.getByRole('row').filter({ hasText: CARMEN.dni });
  const filaEmailCarmen = page.getByRole('row').filter({ hasText: CARMEN.email });
  const filaOtro = page.getByRole('row').filter({ hasText: DNI_OTRO });
  const dialogoNuevo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  const dialogoEditar = page.getByRole('dialog', { name: 'Editar trabajador' });
  const confirmacion = page.getByRole('alertdialog', { name: '¿Borrar a Carmen Soler?' });

  const rellenarNuevo = async (datos: DatosTrabajador) => {
    await dialogoNuevo.getByRole('textbox', { name: 'Nombre' }).fill(datos.nombre);
    await dialogoNuevo.getByRole('textbox', { name: 'Apellidos' }).fill(datos.apellidos);
    await dialogoNuevo.getByRole('textbox', { name: 'DNI' }).fill(datos.dni);
    await dialogoNuevo.getByRole('textbox', { name: 'Email' }).fill(datos.email);
    await dialogoNuevo.getByRole('textbox', { name: 'Contraseña' }).fill(datos.contrasena);
  };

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

  await test.step('Entrar como Administrador → /panel con «Panel de Banco Mislata»', async () => {
    await page.getByRole('textbox', { name: 'Email' }).fill(ADMIN.email);
    await page.getByRole('textbox', { name: 'Contraseña' }).fill(ADMIN.contrasena);
    // En la portada hay otro botón «Entrar»: aquí es el del formulario, por nombre exacto.
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(/\/panel$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' })).toBeVisible();
  });

  await test.step('Partida: pulsar «Trabajadores» del menú → /panel/trabajadores con la tabla, sin Carmen ni el otro', async () => {
    await menu.getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nuevo trabajador' })).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveText(['Nombre', 'Apellidos', 'DNI', 'Email', 'Fecha de alta']);
    // La tabla se rellena tras cargar (GET /api/Trabajador): se espera a la fila del Administrador antes del 0.
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaOtro).toHaveCount(0);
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

  await test.step('Partida: escribir los datos de Carmen y pulsar «Guardar» → se cierra el diálogo y sale su fila', async () => {
    await rellenarNuevo(CARMEN);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador y GET /api/Trabajador. Con el diálogo abierto la tabla está aria-hidden:
    // primero se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaCarmen.getByRole('cell').first()).toHaveText(CARMEN.nombre);
    await expect(filaCarmen.getByRole('cell').nth(1)).toHaveText(CARMEN.apellidos);
    await expect(filaCarmen.getByRole('cell').nth(2)).toHaveText(CARMEN.dni);
    await expect(filaCarmen.getByRole('cell').nth(3)).toHaveText(CARMEN.email);
  });

  await test.step('Pulsar «Trabajadores» del menú → sigue en /panel/trabajadores con la fila de Carmen', async () => {
    // Estando ya en /panel/trabajadores no cambia nada visible: el listado sigue igual.
    await menu.getByRole('link', { name: 'Trabajadores' }).click();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(filaCarmen).toBeVisible();
  });

  await test.step('Pulsar la fila de Carmen → «Editar trabajador» con sus datos y «Cancelar», «Guardar» y «Borrar»', async () => {
    await filaCarmen.click();
    // Al pulsar la fila: GET /api/Trabajador/<id>. El foco va al botón «Cerrar» del diálogo.
    await expect(dialogoEditar).toBeVisible();
    await expect(dialogoEditar.getByRole('heading', { level: 2, name: 'Editar trabajador' })).toBeVisible();
    await expect(dialogoEditar.getByRole('textbox', { name: 'Nombre' })).toHaveValue(CARMEN.nombre);
    await expect(dialogoEditar.getByRole('textbox', { name: 'Apellidos' })).toHaveValue(CARMEN.apellidos);
    await expect(dialogoEditar.getByRole('textbox', { name: 'DNI' })).toHaveValue(CARMEN.dni);
    await expect(dialogoEditar.getByRole('textbox', { name: 'Email' })).toHaveValue(CARMEN.email);
    await expect(dialogoEditar.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Guardar' })).toBeVisible();
    await expect(dialogoEditar.getByRole('button', { name: 'Borrar' })).toBeVisible();
  });

  await test.step('Pulsar «Borrar» → confirmación «¿Borrar a Carmen Soler?» con su texto, «Cancelar» y «Aceptar»', async () => {
    await dialogoEditar.getByRole('button', { name: 'Borrar' }).click();
    // En la confirmación el foco va al propio alertdialog.
    await expect(confirmacion).toBeVisible();
    await expect(confirmacion.getByRole('heading', { level: 2, name: '¿Borrar a Carmen Soler?' })).toBeVisible();
    await expect(confirmacion.getByText('Se borrará el trabajador. Esto no se puede deshacer.')).toBeVisible();
    await expect(confirmacion.getByRole('button', { name: 'Cancelar' })).toBeVisible();
    await expect(confirmacion.getByRole('button', { name: 'Aceptar' })).toBeVisible();
  });

  await test.step('Pulsar «Aceptar» → se cierran los diálogos, sigue el Administrador y ya no está Carmen', async () => {
    await confirmacion.getByRole('button', { name: 'Aceptar' }).click();
    // «Aceptar» hace DELETE /api/Trabajador/<id> y GET /api/Trabajador. Con un diálogo abierto la tabla está
    // aria-hidden: primero se espera a que se cierren los dos diálogos y a la fila del Administrador, y luego al 0.
    await expect(confirmacion).toBeHidden();
    await expect(dialogoEditar).toBeHidden();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Recargar la página → sigue en /panel/trabajadores sin Carmen', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(tituloTrabajadores).toBeVisible();
    // La tabla se rellena después de cargar: se espera a la fila del Administrador antes del 0.
    await expect(filaAdmin).toBeVisible();
    await expect(filaCarmen).toHaveCount(0);
    await expect(filaEmailCarmen).toHaveCount(0);
  });

  await test.step('Dar de alta a otro trabajador con carmen@bancomislata.es → se guarda sin errores y sale su fila', async () => {
    await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
    await expect(dialogoNuevo).toBeVisible();
    await rellenarNuevo(otro);
    await dialogoNuevo.getByRole('button', { name: 'Guardar' }).click();
    // «Guardar» hace POST /api/Trabajador (200) y GET /api/Trabajador: si el email siguiera ocupado, el diálogo
    // no se cerraría. Se espera a que se cierre y luego a la fila.
    await expect(dialogoNuevo).toBeHidden();
    await expect(filaOtro.getByRole('cell').first()).toHaveText(otro.nombre);
    await expect(filaOtro.getByRole('cell').nth(1)).toHaveText(otro.apellidos);
    await expect(filaOtro.getByRole('cell').nth(2)).toHaveText(otro.dni);
    await expect(filaOtro.getByRole('cell').nth(3)).toHaveText(otro.email);
  });

  await test.step('Recargar la página → sigue la fila del otro trabajador con el email de Carmen y no está Carmen', async () => {
    await page.reload();
    await expect(page).toHaveURL(/\/panel\/trabajadores$/);
    await expect(filaOtro.getByRole('cell').first()).toHaveText(otro.nombre);
    await expect(filaOtro.getByRole('cell').nth(1)).toHaveText(otro.apellidos);
    await expect(filaOtro.getByRole('cell').nth(2)).toHaveText(otro.dni);
    await expect(filaOtro.getByRole('cell').nth(3)).toHaveText(otro.email);
    await expect(filaCarmen).toHaveCount(0);
  });
});
