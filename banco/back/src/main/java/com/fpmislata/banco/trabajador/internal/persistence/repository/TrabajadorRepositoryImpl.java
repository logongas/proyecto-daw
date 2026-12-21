package com.fpmislata.banco.trabajador.internal.persistence.repository;

import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.domain.repository.TrabajadorRepository;
import com.fpmislata.banco.trabajador.internal.persistence.dao.TrabajadorDao;
import com.fpmislata.banco.trabajador.internal.persistence.mapper.TrabajadorEntityMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class TrabajadorRepositoryImpl implements TrabajadorRepository {

    private final TrabajadorDao dao;

    public TrabajadorRepositoryImpl(TrabajadorDao dao) {
        this.dao = dao;
    }

    @Override
    public List<Trabajador> listar() {
        return dao.findAllOrdenados().stream().map(TrabajadorEntityMapper::toModel).toList();
    }

    @Override
    public Optional<Trabajador> buscarPorId(long id) {
        return dao.findById(id).map(TrabajadorEntityMapper::toModel);
    }

    @Override
    public Optional<Trabajador> buscarPorEmail(String email) {
        return dao.findByEmail(email).map(TrabajadorEntityMapper::toModel);
    }

    @Override
    public Optional<Trabajador> buscarPorDni(String dni) {
        return dao.findByDni(dni).map(TrabajadorEntityMapper::toModel);
    }

    @Override
    public Trabajador crear(Trabajador trabajador) {
        long id = dao.insert(TrabajadorEntityMapper.toEntity(trabajador));
        return new Trabajador(id, trabajador.nombre(), trabajador.apellidos(), trabajador.dni(), trabajador.email(),
                trabajador.contrasena(), trabajador.fechaAlta());
    }

    @Override
    public void modificar(Trabajador trabajador) {
        dao.update(TrabajadorEntityMapper.toEntity(trabajador));
    }

    @Override
    public void borrar(long id) {
        dao.deleteById(id);
    }

}
