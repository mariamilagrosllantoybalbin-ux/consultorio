-- =====================================================
-- SCRIPT COMPLETO PARA BASE DE DATOS: consultorio
-- Compatible con MySQL / phpMyAdmin
-- Ejecutar en phpMyAdmin importando este archivo
-- =====================================================

-- Usar la base de datos consultorio
USE consultorio;

-- =====================================================
-- TABLA: medico
-- =====================================================
CREATE TABLE IF NOT EXISTS medico (
  id_medico INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  especialidad VARCHAR(50),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: administrador
-- =====================================================
CREATE TABLE IF NOT EXISTS administrador (
  id_admin INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: asistente
-- =====================================================
CREATE TABLE IF NOT EXISTS asistente (
  id_asistente INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: paciente
-- =====================================================
CREATE TABLE IF NOT EXISTS paciente (
  id_paciente INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  edad INT(3),
  sexo ENUM('M','F'),
  direccion VARCHAR(150),
  telefono VARCHAR(15),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: alergias
-- =====================================================
CREATE TABLE IF NOT EXISTS alergias (
  id_alergia INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_paciente INT(11) NOT NULL,
  tipo_alergia VARCHAR(100) NOT NULL,
  descripcion TEXT,
  gravedad ENUM('leve', 'moderada', 'grave') DEFAULT 'leve',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: triage (PRINCIPAL)
-- =====================================================
CREATE TABLE IF NOT EXISTS triage (
  id_triage INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_paciente INT(11) NOT NULL,
  id_medico INT(11),
  id_asistente INT(11),
  fecha_triage TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  presion_arterial VARCHAR(20),
  frecuencia_cardiaca INT(3),
  frecuencia_respiratoria INT(3),
  temperatura DECIMAL(4,2),
  saturacion_oxigeno INT(3),
  peso DECIMAL(5,2),
  altura DECIMAL(4,2),
  observaciones TEXT,
  prioridad ENUM('leve', 'moderado', 'grave') DEFAULT 'leve',
  FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente) ON DELETE CASCADE,
  FOREIGN KEY (id_medico) REFERENCES medico(id_medico) ON DELETE SET NULL,
  FOREIGN KEY (id_asistente) REFERENCES asistente(id_asistente) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: diagnostico
-- =====================================================
CREATE TABLE IF NOT EXISTS diagnostico (
  id_diagnostico INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_triage INT(11) NOT NULL,
  id_medico INT(11),
  diagnostico VARCHAR(255) NOT NULL,
  descripcion TEXT,
  tratamiento TEXT,
  fecha_diagnostico TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_triage) REFERENCES triage(id_triage) ON DELETE CASCADE,
  FOREIGN KEY (id_medico) REFERENCES medico(id_medico) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =====================================================
CREATE INDEX idx_paciente_dni ON paciente(dni);
CREATE INDEX idx_triage_paciente ON triage(id_paciente);
CREATE INDEX idx_triage_medico ON triage(id_medico);
CREATE INDEX idx_triage_asistente ON triage(id_asistente);
CREATE INDEX idx_alergias_paciente ON alergias(id_paciente);
CREATE INDEX idx_diagnostico_triage ON diagnostico(id_triage);

-- =====================================================
-- DATOS DE PRUEBA - USUARIOS
-- =====================================================

-- Médicos de prueba
INSERT INTO medico (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña, especialidad) VALUES
('12345678', 'Juan Carlos', 'Pérez', 'García', 'medico@consultorio.com', 'password123', 'Otorrinolaringología'),
('23456789', 'María Elena', 'López', 'Rodríguez', 'maria.lopez@consultorio.com', 'password123', 'Medicina General'),
('34567890', 'Roberto', 'Sánchez', 'Martínez', 'roberto.sanchez@consultorio.com', 'password123', 'Pediatría')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- Administrador de prueba
INSERT INTO administrador (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña) VALUES
('87654321', 'Admin', 'Sistema', 'ORL', 'admin@consultorio.com', 'password123')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- Asistentes de prueba
INSERT INTO asistente (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña) VALUES
('11223344', 'Ana', 'Torres', 'Vega', 'asistente@consultorio.com', 'password123'),
('22334455', 'Carlos', 'Ruiz', 'Mendoza', 'carlos.ruiz@consultorio.com', 'password123')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- Pacientes de prueba
INSERT INTO paciente (dni, nombre, apellido_paterno, apellido_materno, edad, sexo, direccion, telefono) VALUES
('44556677', 'Pedro', 'González', 'Flores', 35, 'M', 'Av. Principal 123', '987654321'),
('55667788', 'Laura', 'Mendoza', 'Castro', 28, 'F', 'Jr. Los Olivos 456', '912345678'),
('66778899', 'Miguel', 'Herrera', 'Quispe', 42, 'M', 'Calle Las Rosas 789', '956789123')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- =====================================================
-- VERIFICAR INSTALACIÓN
-- =====================================================
SELECT 'Base de datos consultorio configurada correctamente' AS mensaje;
SELECT COUNT(*) AS total_medicos FROM medico;
SELECT COUNT(*) AS total_asistentes FROM asistente;
SELECT COUNT(*) AS total_pacientes FROM paciente;
