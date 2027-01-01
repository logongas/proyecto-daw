import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Boton', () => {
  it('se importa en todos los componentes cuya plantilla lo usa', () => {
    const app = join(process.cwd(), 'src/app');
    const ficheros = (readdirSync(app, { recursive: true }) as string[]).filter(
      (f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'),
    );
    const sinImportar = ficheros.filter((f) => {
      const codigo = readFileSync(join(app, f), 'utf8');
      const url = /templateUrl: '\.\/(.+?)'/.exec(codigo)?.[1];
      const plantilla = url ? readFileSync(join(app, f, '..', url), 'utf8') : '';
      return /<(button|a)\s[^>]*\sboton[\s>]|<(button|a)\sboton[\s>]/.test(plantilla) && !/imports: \[[^\]]*\bBoton\b/.test(codigo);
    });
    expect(sinImportar).toEqual([]);
  });
});
