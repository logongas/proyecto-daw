package com.fpmislata.banco.trabajador.internal.usecase;

import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.domain.service.TrabajadorService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TrabajadorUseCase {

    private final TrabajadorService service;

    public TrabajadorUseCase(TrabajadorService service) {
        this.service = service;
    }

    @Transactional
    public List<Trabajador> listar() {
        return service.listar();
    }

    @Transactional
    public Trabajador leer(long id) {
        return service.leer(id);
    }

    @Transactional
    public Trabajador crear(Trabajador datos, String contrasena) {
        return service.crear(datos, contrasena);
    }

    @Transactional
    public Trabajador modificar(long id, Trabajador datos, String contrasena) {
        return service.modificar(id, datos, contrasena);
    }

    /** @param idConectado el trabajador que hace la baja (el de la sesión) */
    @Transactional
    public void borrar(long id, long idConectado) {
        service.borrar(id, idConectado);
    }

}
