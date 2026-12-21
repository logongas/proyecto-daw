package com.fpmislata.banco.trabajador.internal.domain.service.impl;

import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.util.ContrasenaUtil;
import com.fpmislata.banco.shared.util.DniUtil;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.domain.repository.TrabajadorRepository;
import com.fpmislata.banco.trabajador.internal.domain.service.TrabajadorService;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class TrabajadorServiceImpl implements TrabajadorService {

    private static final Pattern PATRON_DNI = Pattern.compile("^\\d{8}[A-Z]$");

    private final TrabajadorRepository repository;
    private final Clock clock;

    public TrabajadorServiceImpl(TrabajadorRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Override
    public List<Trabajador> listar() {
        return repository.listar();
    }

    @Override
    public Trabajador leer(long id) {
        return repository.buscarPorId(id).orElseThrow(() -> noExiste(id));
    }

    @Override
    public Trabajador crear(Trabajador datos, String contrasena) {
        validarDniYUnicidad(datos, null);
        Trabajador nuevo = new Trabajador(null, datos.nombre(), datos.apellidos(), datos.dni(), datos.email(),
                ContrasenaUtil.cifrar(contrasena), LocalDate.now(clock));
        return repository.crear(nuevo);
    }

    @Override
    public Trabajador modificar(long id, Trabajador datos, String contrasena) {
        Trabajador actual = leer(id);
        validarDniYUnicidad(datos, id);
        String hash = contrasena == null || contrasena.isEmpty() ? actual.contrasena() : ContrasenaUtil.cifrar(contrasena);
        Trabajador modificado = new Trabajador(id, datos.nombre(), datos.apellidos(), datos.dni(), datos.email(),
                hash, actual.fechaAlta());
        repository.modificar(modificado);
        return modificado;
    }

    @Override
    public void borrar(long id, long idConectado) {
        if (id == idConectado) {
            throw new BusinessRuleException(ResultMessage.error(null, "BAJA_PROPIA", "No puedes darte de baja a ti mismo"));
        }
        leer(id);
        repository.borrar(id);
    }

    @Override
    public Trabajador comprobarCredenciales(String email, String contrasena) {
        Trabajador trabajador = repository.buscarPorEmail(email).orElseThrow(() -> new BusinessRuleException(
                ResultMessage.error("email", "EMAIL_NO_EXISTE", "No hay ningún trabajador con ese email")));
        if (!ContrasenaUtil.coincide(contrasena, trabajador.contrasena())) {
            throw new BusinessRuleException(
                    ResultMessage.error("contrasena", "CONTRASENA_INCORRECTA", "La contraseña no es correcta"));
        }
        return trabajador;
    }

    /** DNI válido (RES-04) y email y DNI sin repetir en otro trabajador (RES-01, RES-03); {@code idPropio} es el que se modifica. */
    private void validarDniYUnicidad(Trabajador datos, Long idPropio) {
        if (datos.dni() == null || !PATRON_DNI.matcher(datos.dni()).matches() || !DniUtil.isValid(datos.dni())) {
            throw new BusinessRuleException(ResultMessage.error("dni", "DNI_INVALIDO", "El DNI no es válido"));
        }
        // Se juntan los dos errores para que el usuario vea todo de una vez.
        List<ResultMessage> errores = new java.util.ArrayList<>();
        if (esDeOtro(repository.buscarPorEmail(datos.email()), idPropio)) {
            errores.add(ResultMessage.error("email", "EMAIL_DUPLICADO", "Ya hay un trabajador con ese email"));
        }
        if (esDeOtro(repository.buscarPorDni(datos.dni()), idPropio)) {
            errores.add(ResultMessage.error("dni", "DNI_DUPLICADO", "Ya hay un trabajador con ese DNI"));
        }
        if (!errores.isEmpty()) {
            throw new BusinessRuleException(errores);
        }
    }

    private boolean esDeOtro(Optional<Trabajador> encontrado, Long idPropio) {
        return encontrado.isPresent() && !encontrado.get().id().equals(idPropio);
    }

    private NotFoundException noExiste(long id) {
        return new NotFoundException(ResultMessage.error(null, "TRABAJADOR_NO_ENCONTRADO", "No existe el trabajador " + id));
    }

}
