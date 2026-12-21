import { formatearFecha } from './fecha';

describe('formatearFecha', () => {
  it('pasa yyyy-MM-dd a dd/MM/yyyy', () => {
    expect(formatearFecha('2026-01-05')).toBe('05/01/2026');
  });

  it('deja igual lo que no es una fecha yyyy-MM-dd', () => {
    expect(formatearFecha('Mesa')).toBe('Mesa');
    expect(formatearFecha('05/01/2026')).toBe('05/01/2026');
  });

  it('null y undefined dan texto vacío', () => {
    expect(formatearFecha(null)).toBe('');
    expect(formatearFecha(undefined)).toBe('');
  });
});
