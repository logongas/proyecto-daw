import type { Page } from '@playwright/test';
import { expect } from '../fixtures';

// Ayudas comunes de los tests del panel de trabajadores: entrar como Administrador, ir a «Trabajadores»,
// dar de alta un trabajador y borrarlo por su DNI (para la limpieza). Todo por la interfaz.
// Las aserciones de los pasos de cada guion van en su .spec.ts: aquí solo esperas de navegación y limpieza.

export const ADMIN = { email: 'admin@bancomislata.es', contrasena: 'admin1234', dni: '12345678Z' };

export type DatosTrabajador = {
  nombre: string;
  apellidos: string;
  dni: string;
  email: string;
  contrasena: string;
};

/** Desde cualquier sitio: portada → «Acceso de trabajadores» → entra como Administrador y espera al panel. */
export async function entrarComoAdmin(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('link', { name: 'Acceso de trabajadores' }).click();
  await expect(page).toHaveURL(/\/entrar$/);
  await page.getByRole('textbox', { name: 'Email' }).fill(ADMIN.email);
  await page.getByRole('textbox', { name: 'Contraseña' }).fill(ADMIN.contrasena);
  // En la portada también hay un botón «Entrar»: aquí es el del formulario (nombre exacto).
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Panel de Banco Mislata' })).toBeVisible();
}

/** Pulsa «Trabajadores» del menú lateral y espera a que la tabla esté cargada (con la fila del Administrador). */
export async function abrirTrabajadores(page: Page): Promise<void> {
  await page.getByRole('navigation', { name: 'Menú del panel' }).getByRole('link', { name: 'Trabajadores' }).click();
  await esperarTablaCargada(page);
}

/** La tabla se rellena después de cargar la página: se espera a la fila del Administrador, que siempre está. */
export async function esperarTablaCargada(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/panel\/trabajadores$/);
  await expect(page.getByRole('row').filter({ hasText: ADMIN.dni })).toBeVisible();
}

/** Abre «Nuevo trabajador», rellena los cinco campos, pulsa «Guardar» y espera a que se cierre el diálogo. */
export async function darDeAltaTrabajador(page: Page, datos: DatosTrabajador): Promise<void> {
  await page.getByRole('button', { name: 'Nuevo trabajador' }).click();
  const dialogo = page.getByRole('dialog', { name: 'Nuevo trabajador' });
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole('textbox', { name: 'Nombre' }).fill(datos.nombre);
  await dialogo.getByRole('textbox', { name: 'Apellidos' }).fill(datos.apellidos);
  await dialogo.getByRole('textbox', { name: 'DNI' }).fill(datos.dni);
  await dialogo.getByRole('textbox', { name: 'Email' }).fill(datos.email);
  await dialogo.getByRole('textbox', { name: 'Contraseña' }).fill(datos.contrasena);
  await dialogo.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialogo).toBeHidden();
}

/**
 * Borra, por la interfaz, a los trabajadores con esos DNI que existan (para limpiar antes y después).
 * Entra como Administrador en un contexto limpio (vale aunque el test haya fallado a medias o con un diálogo
 * abierto) y, por cada DNI con fila: fila → «Editar trabajador» → «Borrar» → «Aceptar».
 */
export async function borrarSiExisten(page: Page, dnis: string[]): Promise<void> {
  await page.context().clearCookies();
  await entrarComoAdmin(page);
  await abrirTrabajadores(page);
  for (const dni of dnis) {
    const fila = page.getByRole('row').filter({ hasText: dni });
    if ((await fila.count()) === 0) {
      continue;
    }
    await fila.click();
    const editar = page.getByRole('dialog', { name: 'Editar trabajador' });
    await expect(editar).toBeVisible();
    await editar.getByRole('button', { name: 'Borrar' }).click();
    const confirmar = page.getByRole('alertdialog');
    await expect(confirmar).toBeVisible();
    await confirmar.getByRole('button', { name: 'Aceptar' }).click();
    // Con un diálogo abierto la tabla queda aria-hidden: primero se espera a que se cierren los diálogos.
    await expect(confirmar).toBeHidden();
    await expect(editar).toBeHidden();
    await expect(fila).toHaveCount(0);
  }
}
