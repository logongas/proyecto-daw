-- Trabajador inicial: contraseña admin1234 (hash BCrypt).
INSERT INTO trabajador (nombre, apellidos, dni, email, contrasena, fecha_alta)
VALUES ('Administrador', 'Banco Mislata', '12345678Z', 'admin@bancomislata.es',
        '$2a$10$zR3d55NPrRUY/S2motv7xeLvMRIVlMJvLbpsOCxHx.E4JXpGhtk2O', CURRENT_DATE);
