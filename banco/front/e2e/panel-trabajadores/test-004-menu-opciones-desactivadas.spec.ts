import { test, expect } from '../fixtures';

// El test no crea datos: no lleva afterEach porque no hay nada que limpiar.
// Ningún elemento que usa el guion tiene data-testid: se localizan por rol y nombre.
// Las cinco opciones sin hacer son links con aria-disabled="true" y sin href: toBeDisabled() comprueba
// que están desactivadas (en «Trabajadores», toBeEnabled()). Se ven atenuadas (opacidad 0.3 en el texto).
// Trampa: tienen pointer-events: none, así que click() espera a que el link esté «enabled» y acaba en
// timeout. Para pulsarlas como un usuario se usa click({ force: true }) y después se comprueba que la URL
// y la página no cambian (no hay ninguna navegación que esperar).
// Tras «Entrar» la app hace POST /api/Sesion y navega a /panel: se espera a la URL y al encabezado.
// Al pulsar las opciones desactivadas no se hace ninguna petición a la API: se apuntan las que salen
// durante las pulsaciones y se comprueba que no hay ninguna.
// Sin errores en la consola ni respuestas 4xx/5xx en todo el recorrido: no hay errores esperados.

const DESACTIVADAS = ['Clientes', 'Bloqueados', 'Límites', 'Bancos', 'Mis datos'];

test('test-004-menu-opciones-desactivadas', async ({ page }) => {
  const menu = page.getByRole('navigation', { name: 'Menú del panel' });
  // exact: true, para que cada nombre dé solo su link.
  const opcion = (nombre: string) => menu.getByRole('link', { name: nombre, exact: true });
  const tituloPanel = page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' });
  const bienvenida = page.getByRole('paragraph').filter({ hasText: 'Elige una opción del menú para empezar.' });

  // Peticiones a la API hechas mientras se pulsan las opciones desactivadas (solo se observan).
  let mirandoPeticiones = false;
  const peticionesApi: string[] = [];
  page.on('request', (peticion) => {
    if (mirandoPeticiones && new URL(peticion.url()).pathname.startsWith('/api/')) {
      peticionesApi.push(`${peticion.method()} ${peticion.url()}`);
    }
  });

  async function sigueEnElPanel() {
    await expect(page).toHaveURL(/\/panel$/);
    await expect(tituloPanel).toBeVisible();
    await expect(bienvenida).toBeVisible();
  }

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

  await test.step('Entrar como Administrador → panel con la bienvenida, cinco opciones desactivadas y «Trabajadores» activo', async () => {
    await page.getByRole('textbox', { name: 'Email' }).fill('admin@bancomislata.es');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('admin1234');
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await sigueEnElPanel();
    for (const nombre of DESACTIVADAS) {
      await expect(opcion(nombre)).toBeDisabled();
    }
    await expect(opcion('Trabajadores')).toBeEnabled();
  });

  mirandoPeticiones = true;
  // Pasos 4 a 7: «Clientes», «Bloqueados», «Límites» y «Bancos».
  for (const nombre of ['Clientes', 'Bloqueados', 'Límites', 'Bancos']) {
    await test.step(`Pulsar «${nombre}» del menú → no pasa nada: sigue en /panel con el encabezado y la bienvenida`, async () => {
      await opcion(nombre).click({ force: true });
      await sigueEnElPanel();
    });
  }

  await test.step('Pulsar «Mis datos» del menú → no pasa nada: sigue en /panel y los cinco links siguen desactivados', async () => {
    await opcion('Mis datos').click({ force: true });
    await sigueEnElPanel();
    for (const nombre of DESACTIVADAS) {
      await expect(opcion(nombre)).toBeDisabled();
    }
  });
  mirandoPeticiones = false;
  expect(peticionesApi, 'peticiones a la API al pulsar las opciones desactivadas').toEqual([]);
});
