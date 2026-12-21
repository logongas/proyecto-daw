package com.fpmislata.banco.trabajador.internal.persistence.dao.impl;

import com.fpmislata.banco.trabajador.internal.persistence.dao.TrabajadorDao;
import com.fpmislata.banco.trabajador.internal.persistence.entity.TrabajadorEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.util.List;
import java.util.Optional;

@Repository
public class TrabajadorDaoImpl implements TrabajadorDao {

    private static final String COLUMNAS = "id, nombre, apellidos, dni, email, contrasena, fecha_alta";

    private final JdbcClient jdbc;

    public TrabajadorDaoImpl(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public List<TrabajadorEntity> findAllOrdenados() {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM trabajador ORDER BY apellidos, nombre, id")
                .query((rs, n) -> mapear(rs)).list();
    }

    @Override
    public Optional<TrabajadorEntity> findById(long id) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM trabajador WHERE id = :id")
                .param("id", id).query((rs, n) -> mapear(rs)).optional();
    }

    @Override
    public Optional<TrabajadorEntity> findByEmail(String email) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM trabajador WHERE email = :email")
                .param("email", email).query((rs, n) -> mapear(rs)).optional();
    }

    @Override
    public Optional<TrabajadorEntity> findByDni(String dni) {
        return jdbc.sql("SELECT " + COLUMNAS + " FROM trabajador WHERE dni = :dni")
                .param("dni", dni).query((rs, n) -> mapear(rs)).optional();
    }

    @Override
    public long insert(TrabajadorEntity e) {
        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.sql("INSERT INTO trabajador (nombre, apellidos, dni, email, contrasena, fecha_alta) "
                        + "VALUES (:nombre, :apellidos, :dni, :email, :contrasena, :fechaAlta)")
                .param("nombre", e.nombre()).param("apellidos", e.apellidos()).param("dni", e.dni())
                .param("email", e.email()).param("contrasena", e.contrasena())
                .param("fechaAlta", Date.valueOf(e.fechaAlta()))
                .update(keys, "id");
        return keys.getKey().longValue();
    }

    @Override
    public void update(TrabajadorEntity e) {
        jdbc.sql("UPDATE trabajador SET nombre = :nombre, apellidos = :apellidos, dni = :dni, email = :email, "
                        + "contrasena = :contrasena WHERE id = :id")
                .param("nombre", e.nombre()).param("apellidos", e.apellidos()).param("dni", e.dni())
                .param("email", e.email()).param("contrasena", e.contrasena()).param("id", e.id())
                .update();
    }

    @Override
    public void deleteById(long id) {
        jdbc.sql("DELETE FROM trabajador WHERE id = :id").param("id", id).update();
    }

    private static TrabajadorEntity mapear(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new TrabajadorEntity(rs.getLong("id"), rs.getString("nombre"), rs.getString("apellidos"),
                rs.getString("dni"), rs.getString("email"), rs.getString("contrasena"),
                rs.getDate("fecha_alta").toLocalDate());
    }

}
