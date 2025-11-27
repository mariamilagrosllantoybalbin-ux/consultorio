-- Create medico table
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
);

-- Create administrador table
CREATE TABLE IF NOT EXISTS administrador (
  id_admin INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create asistente table
CREATE TABLE IF NOT EXISTS asistente (
  id_asistente INT(11) PRIMARY KEY AUTO_INCREMENT,
  dni VARCHAR(8) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL,
  apellido_paterno VARCHAR(50) NOT NULL,
  apellido_materno VARCHAR(50) NOT NULL,
  correo VARCHAR(100) NOT NULL UNIQUE,
  contraseña VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create paciente table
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
);

-- Create triage table
CREATE TABLE IF NOT EXISTS triage (
  id_triage INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_paciente INT(11) NOT NULL,
  id_medico INT(11),
  fecha_triage TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  presion_arterial VARCHAR(10),
  frecuencia_cardiaca INT(3),
  temperatura DECIMAL(4,2),
  saturacion_oxigeno INT(3),
  observaciones TEXT,
  FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente),
  FOREIGN KEY (id_medico) REFERENCES medico(id_medico)
);

-- Create diagnostico table
CREATE TABLE IF NOT EXISTS diagnostico (
  id_diagnostico INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_triage INT(11) NOT NULL,
  diagnostico VARCHAR(255) NOT NULL,
  descripcion TEXT,
  tratamiento TEXT,
  fecha_diagnostico TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_triage) REFERENCES triage(id_triage)
);

-- Insert demo users
INSERT INTO medico (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña, especialidad) 
VALUES ('12345678', 'Juan', 'Pérez', 'García', 'medico@consultorio.com', 'password123', 'ORL');

INSERT INTO administrador (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña) 
VALUES ('87654321', 'Admin', 'Sistema', 'ORL', 'admin@consultorio.com', 'password123');

INSERT INTO asistente (dni, nombre, apellido_paterno, apellido_materno, correo, contraseña) 
VALUES ('11223344', 'Asistente', 'Clínica', 'ORL', 'asistente@consultorio.com', 'password123');
