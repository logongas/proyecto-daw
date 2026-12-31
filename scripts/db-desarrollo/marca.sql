-- Marca de que este servidor es el de desarrollo: sin ella, reset-database-develop no borra nada.
-- La ejecuta MariaDB una sola vez, al crear el contenedor con start. Nunca se pone en las migraciones ni en producción.
CREATE DATABASE entorno_desarrollo;
-- Sin este permiso, el usuario de la aplicación no la vería.
GRANT SELECT ON entorno_desarrollo.* TO 'banco'@'%';
