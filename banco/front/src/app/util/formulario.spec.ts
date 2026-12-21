import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, maxLength, required, schema, validate } from '@angular/forms/signals';

import { mensajesFormulario, validarFormulario } from './formulario';

describe('mensajesFormulario', () => {
  function crear(nombre: string) {
    return TestBed.runInInjectionContext(() =>
      form(signal({ nombre }), (p) => {
        required(p.nombre, { message: 'El nombre es obligatorio' });
        maxLength(p.nombre, 5, { message: 'El nombre no puede tener más de 5 caracteres' });
      }),
    );
  }

  it('un formulario válido no da mensajes', () => {
    expect(mensajesFormulario(crear('Ana'))).toEqual([]);
  });

  it('traduce cada error a un ResultMessage con su campo y su texto', () => {
    expect(mensajesFormulario(crear(''))).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
    ]);
    expect(mensajesFormulario(crear('Demasiado largo'))).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre no puede tener más de 5 caracteres' },
    ]);
  });

  describe('con un error sobre el formulario entero (validación cruzada)', () => {
    interface Fechas {
      nombre: string;
      desde: number;
      hasta: number;
    }

    function crearCruzado(valor: Fechas) {
      return TestBed.runInInjectionContext(() =>
        form(signal(valor), (p) => {
          required(p.nombre, { message: 'El nombre es obligatorio' });
          validate(p, ({ value }) =>
            value().desde > value().hasta
              ? { kind: 'rango', message: 'El inicio no puede ser posterior al fin' }
              : null,
          );
        }),
      );
    }

    it('no lanza y el mensaje sale sin la propiedad field', () => {
      const formulario = crearCruzado({ nombre: 'Ana', desde: 5, hasta: 1 });

      expect(() => mensajesFormulario(formulario)).not.toThrow();
      const mensajes = mensajesFormulario(formulario);
      expect(mensajes).toEqual([{ severity: 'ERROR', message: 'El inicio no puede ser posterior al fin' }]);
      expect('field' in mensajes[0]).toBe(false);
    });

    it('si la validación cruzada se cumple no da mensajes', () => {
      expect(mensajesFormulario(crearCruzado({ nombre: 'Ana', desde: 1, hasta: 5 }))).toEqual([]);
    });

    it('mezclado con un error de campo, el de campo lleva su field y el de raíz no', () => {
      const mensajes = mensajesFormulario(crearCruzado({ nombre: '', desde: 5, hasta: 1 }));

      expect(mensajes).toHaveLength(2);
      const deCampo = mensajes.find((m) => m.message === 'El nombre es obligatorio');
      const deRaiz = mensajes.find((m) => m.message === 'El inicio no puede ser posterior al fin');
      expect(deCampo).toEqual({ severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' });
      expect(deRaiz).toEqual({ severity: 'ERROR', message: 'El inicio no puede ser posterior al fin' });
      expect('field' in deRaiz!).toBe(false);
    });
  });
});

describe('validarFormulario', () => {
  interface Persona {
    nombre: string;
    edad: number;
  }

  const conNombre = schema<Persona>((p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    maxLength(p.nombre, 5, { message: 'El nombre no puede tener más de 5 caracteres' });
  });
  const mayorDeEdad = schema<Persona>((p) => {
    validate(p.edad, ({ value }) => (value() < 18 ? { kind: 'edad', message: 'Tiene que ser mayor de edad' } : null));
  });

  // Se llama fuera del contexto de inyección, como dentro de una acción: por eso recibe el Injector.
  let injector: Injector;

  beforeEach(() => {
    injector = TestBed.inject(Injector);
  });

  it('con un valor válido devuelve una lista vacía', () => {
    expect(validarFormulario(signal<Persona>({ nombre: 'Ana', edad: 30 }), conNombre, injector)).toEqual([]);
  });

  it('con un valor inválido devuelve sus mensajes', () => {
    expect(validarFormulario(signal<Persona>({ nombre: '', edad: 30 }), conNombre, injector)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
    ]);
  });

  it('valida el valor que tiene la señal en el momento de llamarla', () => {
    const modelo = signal<Persona>({ nombre: '', edad: 30 });
    expect(validarFormulario(modelo, conNombre, injector)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
    ]);

    modelo.set({ nombre: 'Demasiado largo', edad: 30 });
    expect(validarFormulario(modelo, conNombre, injector)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre no puede tener más de 5 caracteres' },
    ]);

    modelo.set({ nombre: 'Ana', edad: 30 });
    expect(validarFormulario(modelo, conNombre, injector)).toEqual([]);
  });

  it('con dos esquemas sobre la misma señal, cada uno da solo sus mensajes', () => {
    const modelo = signal<Persona>({ nombre: '', edad: 10 });

    expect(validarFormulario(modelo, conNombre, injector)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
    ]);
    expect(validarFormulario(modelo, mayorDeEdad, injector)).toEqual([
      { severity: 'ERROR', field: 'edad', message: 'Tiene que ser mayor de edad' },
    ]);
    // Validar con uno no deja sus reglas puestas para el siguiente.
    expect(validarFormulario(modelo, conNombre, injector)).toEqual([
      { severity: 'ERROR', field: 'nombre', message: 'El nombre es obligatorio' },
    ]);
  });

  it('no modifica el modelo', () => {
    const valor: Persona = { nombre: '', edad: 10 };
    const modelo = signal<Persona>(valor);

    validarFormulario(modelo, conNombre, injector);
    validarFormulario(modelo, mayorDeEdad, injector);

    expect(modelo()).toBe(valor);
    expect(modelo()).toEqual({ nombre: '', edad: 10 });
  });

  it('un error de raíz (validación cruzada) sale sin field', () => {
    const cruzado = schema<Persona>((p) => {
      validate(p, ({ value }) =>
        value().nombre === 'Ana' && value().edad < 18 ? { kind: 'cruzada', message: 'Ana tiene que ser mayor de edad' } : null,
      );
    });

    const mensajes = validarFormulario(signal<Persona>({ nombre: 'Ana', edad: 10 }), cruzado, injector);

    expect(mensajes).toEqual([{ severity: 'ERROR', message: 'Ana tiene que ser mayor de edad' }]);
    expect('field' in mensajes[0]).toBe(false);
  });
});
