package com.fpmislata.banco.trabajador.internal.domain.service;

import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.util.ContrasenaUtil;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.domain.repository.TrabajadorRepository;
import com.fpmislata.banco.trabajador.internal.domain.service.impl.TrabajadorServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class TrabajadorServiceImplTest {

    private static final LocalDate HOY = LocalDate.of(2026, 12, 21);

    private FakeRepository repository;
    private TrabajadorService service;
    private Trabajador luis;
    private Trabajador carmen;

    @BeforeEach
    void preparar() {
        repository = new FakeRepository();
        Clock clock = Clock.fixed(Instant.parse("2026-12-21T10:00:00Z"), ZoneOffset.UTC);
        service = new TrabajadorServiceImpl(repository, clock);
        luis = repository.crear(new Trabajador(null, "Luis", "Pérez", "23456789D", "luis@bancomislata.es",
                ContrasenaUtil.cifrar("luis12345"), LocalDate.of(2025, 1, 1)));
        carmen = repository.crear(new Trabajador(null, "Carmen", "Soler", "34567890V", "carmen@bancomislata.es",
                ContrasenaUtil.cifrar("carmen2026"), LocalDate.of(2025, 2, 2)));
    }

    private static Trabajador datos(String dni, String email) {
        return new Trabajador(null, "Nuevo", "Trabajador", dni, email, null, null);
    }

    private static List<ResultMessage> mensajes(BusinessRuleException e) {
        return e.getMessages();
    }

    // --- crear ---

    @Test
    void crearGuardaConFechaDeHoyYContrasenaCifrada() {
        Trabajador creado = service.crear(datos("45678901G", "nuevo@bancomislata.es"), "nuevo2026");

        assertNotNull(creado.id());
        assertEquals(HOY, creado.fechaAlta());
        assertNotEquals("nuevo2026", creado.contrasena());
        assertTrue(ContrasenaUtil.coincide("nuevo2026", creado.contrasena()));
    }

    @Test
    void crearIgnoraIdYFechaDeAltaQueVenganEnLosDatos() {
        Trabajador conIdYFecha = new Trabajador(999L, "N", "T", "45678901G", "n@bancomislata.es", null, LocalDate.of(2000, 1, 1));
        Trabajador creado = service.crear(conIdYFecha, "nuevo2026");

        assertNotEquals(999L, creado.id());
        assertEquals(HOY, creado.fechaAlta());
    }

    @Test
    void crearRechazaEmailDuplicado() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.crear(datos("45678901G", "luis@bancomislata.es"), "nuevo2026"));
        assertEquals("email", mensajes(e).get(0).field());
        assertEquals("EMAIL_DUPLICADO", mensajes(e).get(0).code());
        assertEquals("Ya hay un trabajador con ese email", mensajes(e).get(0).message());
    }

    @Test
    void crearRechazaDniDuplicado() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.crear(datos("23456789D", "otro@bancomislata.es"), "nuevo2026"));
        assertEquals("dni", mensajes(e).get(0).field());
        assertEquals("DNI_DUPLICADO", mensajes(e).get(0).code());
        assertEquals("Ya hay un trabajador con ese DNI", mensajes(e).get(0).message());
    }

    @Test
    void crearDevuelveLosDosDuplicadosJuntos() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.crear(datos("23456789D", "luis@bancomislata.es"), "nuevo2026"));
        assertEquals(2, mensajes(e).size());
    }

    @Test
    void crearAceptaUnDniConLetraCorrecta() {
        assertDoesNotThrow(() -> service.crear(datos("45678901G", "a@bancomislata.es"), "12345678"));
    }

    @Test
    void crearRechazaDniConLetraIncorrecta() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.crear(datos("34567890A", "a@bancomislata.es"), "12345678"));
        assertEquals("DNI_INVALIDO", mensajes(e).get(0).code());
        assertEquals("El DNI no es válido", mensajes(e).get(0).message());
    }

    @Test
    void crearRechazaDniConSieteDigitos() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.crear(datos("3456789V", "a@bancomislata.es"), "12345678"));
        assertEquals("DNI_INVALIDO", mensajes(e).get(0).code());
    }

    @Test
    void dniValidoConLetraCorrectaDelEjemploDeLaSpec() {
        // 34567890V es el que dice la spec; ya existe como carmen, así que se prueba con otro trabajador nuevo tras borrarla.
        repository.borrar(carmen.id());
        assertDoesNotThrow(() -> service.crear(datos("34567890V", "a@bancomislata.es"), "12345678"));
    }

    // --- leer y listar ---

    @Test
    void leerDevuelveElTrabajador() {
        assertEquals("Luis", service.leer(luis.id()).nombre());
    }

    @Test
    void leerUnoQueNoExisteLanzaNotFound() {
        assertThrows(NotFoundException.class, () -> service.leer(12345));
    }

    @Test
    void listarOrdenaPorApellidosYNombre() {
        List<Trabajador> lista = service.listar();
        assertEquals(List.of("Pérez", "Soler"), lista.stream().map(Trabajador::apellidos).toList());
    }

    // --- modificar ---

    @Test
    void modificarPermiteGuardarSinCambiarSuEmailNiSuDni() {
        Trabajador modificado = service.modificar(carmen.id(),
                new Trabajador(null, "Carmen M.", "Soler", "34567890V", "carmen@bancomislata.es", null, null), "");
        assertEquals("Carmen M.", modificado.nombre());
        assertEquals("Carmen M.", repository.buscarPorId(carmen.id()).orElseThrow().nombre());
    }

    @Test
    void modificarRechazaElEmailDeOtro() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class, () -> service.modificar(carmen.id(),
                datos("34567890V", "luis@bancomislata.es"), null));
        assertEquals("EMAIL_DUPLICADO", mensajes(e).get(0).code());
    }

    @Test
    void modificarRechazaElDniDeOtro() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class, () -> service.modificar(carmen.id(),
                datos("23456789D", "carmen@bancomislata.es"), null));
        assertEquals("DNI_DUPLICADO", mensajes(e).get(0).code());
    }

    @Test
    void modificarRechazaDniInvalido() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class, () -> service.modificar(carmen.id(),
                datos("34567890A", "carmen@bancomislata.es"), null));
        assertEquals("DNI_INVALIDO", mensajes(e).get(0).code());
    }

    @Test
    void modificarConContrasenaVaciaONulaConservaLaAnterior() {
        String hash = carmen.contrasena();
        service.modificar(carmen.id(), datos("34567890V", "carmen@bancomislata.es"), "");
        assertEquals(hash, repository.buscarPorId(carmen.id()).orElseThrow().contrasena());
        service.modificar(carmen.id(), datos("34567890V", "carmen@bancomislata.es"), null);
        assertEquals(hash, repository.buscarPorId(carmen.id()).orElseThrow().contrasena());
    }

    @Test
    void modificarConContrasenaLaSustituyeCifrada() {
        service.modificar(carmen.id(), datos("34567890V", "carmen@bancomislata.es"), "nueva12345");
        Trabajador guardado = repository.buscarPorId(carmen.id()).orElseThrow();
        assertTrue(ContrasenaUtil.coincide("nueva12345", guardado.contrasena()));
        assertFalse(ContrasenaUtil.coincide("carmen2026", guardado.contrasena()));
    }

    @Test
    void modificarNoCambiaLaFechaDeAlta() {
        Trabajador modificado = service.modificar(carmen.id(),
                new Trabajador(null, "C", "S", "34567890V", "carmen@bancomislata.es", null, LocalDate.of(1999, 9, 9)), null);
        assertEquals(carmen.fechaAlta(), modificado.fechaAlta());
        assertEquals(carmen.fechaAlta(), repository.buscarPorId(carmen.id()).orElseThrow().fechaAlta());
    }

    @Test
    void modificarUnoQueNoExisteLanzaNotFound() {
        assertThrows(NotFoundException.class,
                () -> service.modificar(12345, datos("34567890V", "x@bancomislata.es"), null));
    }

    // --- borrar ---

    @Test
    void borrarOtroTrabajadorLoBorraYLiberaSuEmailYSuDni() {
        service.borrar(carmen.id(), luis.id());
        assertTrue(repository.buscarPorId(carmen.id()).isEmpty());
        assertDoesNotThrow(() -> service.crear(datos("34567890V", "carmen@bancomislata.es"), "12345678"));
    }

    @Test
    void borrarseAsiMismoEstaProhibido() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class, () -> service.borrar(luis.id(), luis.id()));
        assertEquals("BAJA_PROPIA", mensajes(e).get(0).code());
        assertEquals("No puedes darte de baja a ti mismo", mensajes(e).get(0).message());
        assertTrue(repository.buscarPorId(luis.id()).isPresent());
    }

    @Test
    void borrarUnoQueNoExisteLanzaNotFound() {
        assertThrows(NotFoundException.class, () -> service.borrar(12345, luis.id()));
    }

    // --- credenciales ---

    @Test
    void credencialesCorrectasDevuelvenElTrabajador() {
        assertEquals(luis.id(), service.comprobarCredenciales("luis@bancomislata.es", "luis12345").id());
    }

    @Test
    void credencialesConEmailQueNoExisteDanElMensajeDelCampoEmail() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.comprobarCredenciales("nadie@bancomislata.es", "luis12345"));
        assertEquals("email", mensajes(e).get(0).field());
        assertEquals("EMAIL_NO_EXISTE", mensajes(e).get(0).code());
        assertEquals("No hay ningún trabajador con ese email", mensajes(e).get(0).message());
    }

    @Test
    void credencialesConContrasenaIncorrectaDanElMensajeDelCampoContrasena() {
        BusinessRuleException e = assertThrows(BusinessRuleException.class,
                () -> service.comprobarCredenciales("luis@bancomislata.es", "mala"));
        assertEquals("contrasena", mensajes(e).get(0).field());
        assertEquals("CONTRASENA_INCORRECTA", mensajes(e).get(0).code());
        assertEquals("La contraseña no es correcta", mensajes(e).get(0).message());
    }

    /** Repositorio en memoria. */
    private static class FakeRepository implements TrabajadorRepository {

        private final List<Trabajador> filas = new ArrayList<>();
        private long siguiente = 1;

        @Override
        public List<Trabajador> listar() {
            return filas.stream().sorted(Comparator.comparing(Trabajador::apellidos).thenComparing(Trabajador::nombre)).toList();
        }

        @Override
        public Optional<Trabajador> buscarPorId(long id) {
            return filas.stream().filter(t -> t.id() == id).findFirst();
        }

        @Override
        public Optional<Trabajador> buscarPorEmail(String email) {
            return filas.stream().filter(t -> t.email().equalsIgnoreCase(email)).findFirst();
        }

        @Override
        public Optional<Trabajador> buscarPorDni(String dni) {
            return filas.stream().filter(t -> t.dni().equals(dni)).findFirst();
        }

        @Override
        public Trabajador crear(Trabajador t) {
            Trabajador guardado = new Trabajador(siguiente++, t.nombre(), t.apellidos(), t.dni(), t.email(), t.contrasena(), t.fechaAlta());
            filas.add(guardado);
            return guardado;
        }

        @Override
        public void modificar(Trabajador t) {
            borrar(t.id());
            filas.add(t);
        }

        @Override
        public void borrar(long id) {
            filas.removeIf(t -> t.id() == id);
        }
    }

}
