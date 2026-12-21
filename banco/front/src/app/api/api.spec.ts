import { API_BASE_URL, apiUrl, mensajesError } from './api';

describe('api', () => {
  describe('apiUrl', () => {
    it('monta la URL del recurso', () => {
      expect(API_BASE_URL).toBe('/api');
      expect(apiUrl('Producto')).toBe('/api/Producto');
    });

    it('añade el id', () => {
      expect(apiUrl('Producto', 7)).toBe('/api/Producto/7');
      expect(apiUrl('Producto', 0)).toBe('/api/Producto/0');
    });
  });

  describe('mensajesError', () => {
    it('saca los mensajes del envoltorio', () => {
      const messages = [{ severity: 'ERROR' as const, field: 'email', message: 'Obligatorio' }];

      expect(mensajesError({ error: { data: null, messages } })).toEqual(messages);
    });

    it('sin envoltorio devuelve un error global genérico', () => {
      for (const error of [{ error: null }, { error: '<html>502</html>' }, { error: {} }, { error: { messages: [] } }, null]) {
        const mensajes = mensajesError(error);

        expect(mensajes.length).toBe(1);
        expect(mensajes[0].severity).toBe('ERROR');
        expect(mensajes[0].field).toBeUndefined();
        expect(mensajes[0].message).toBeTruthy();
      }
    });
  });
});
