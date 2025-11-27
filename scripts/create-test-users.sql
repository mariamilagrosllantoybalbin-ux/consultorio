-- Crear usuarios de prueba en la BD MySQL consultorio
-- Ejecuta este script en PHPMyAdmin en la pestaña SQL

-- Insertar médico de prueba
INSERT INTO medico (correo, contraseña, nombre, apellido_paterno, apellido_materno, especialidad, fecha_registro) 
VALUES ('medico@consultorio.com', 'password123', 'Carlos', 'García', 'López', 'Otorrinolaringología', NOW());

-- Insertar asistente de prueba
INSERT INTO asistente (correo, contraseña, nombre, apellido_paterno, apellido_materno, fecha_registro) 
VALUES ('asistente@consultorio.com', 'password123', 'Ana', 'Rodríguez', 'Martínez', NOW());

-- Insertar administrador de prueba
INSERT INTO administrador (correo, contraseña, nombre, apellido_paterno, apellido_materno, fecha_registro) 
VALUES ('admin@consultorio.com', 'password123', 'Juan', 'Pérez', 'García', NOW());
