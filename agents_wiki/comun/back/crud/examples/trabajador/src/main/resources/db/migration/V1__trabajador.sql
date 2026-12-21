CREATE TABLE trabajador (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    nombre     VARCHAR(100) NOT NULL,
    apellidos  VARCHAR(100) NOT NULL,
    dni        VARCHAR(9)   NOT NULL,
    email      VARCHAR(100) NOT NULL,
    contrasena VARCHAR(100) NOT NULL,
    fecha_alta DATE         NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_trabajador_email UNIQUE (email),
    CONSTRAINT uk_trabajador_dni UNIQUE (dni)
);
