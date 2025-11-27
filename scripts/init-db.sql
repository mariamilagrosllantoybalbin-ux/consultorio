-- Tabla de Administradores
CREATE TABLE IF NOT EXISTS administradores (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  contraseña VARCHAR(255) NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado BOOLEAN DEFAULT TRUE
);

-- Tabla de Médicos
CREATE TABLE IF NOT EXISTS medicos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  contraseña VARCHAR(255) NOT NULL,
  especialidad VARCHAR(255),
  numero_colegiado VARCHAR(100) UNIQUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado BOOLEAN DEFAULT TRUE
);

-- Tabla de Asistentes
CREATE TABLE IF NOT EXISTS asistentes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  contraseña VARCHAR(255) NOT NULL,
  rol VARCHAR(100),
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado BOOLEAN DEFAULT TRUE
);

-- Tabla de Pacientes
CREATE TABLE IF NOT EXISTS pacientes (
  id SERIAL PRIMARY KEY,
  dni VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  fecha_nacimiento DATE,
  genero VARCHAR(20),
  email VARCHAR(255),
  telefono VARCHAR(20),
  direccion VARCHAR(500),
  ciudad VARCHAR(100),
  pais VARCHAR(100),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  estado BOOLEAN DEFAULT TRUE
);

-- Tabla de Alergias
CREATE TABLE IF NOT EXISTS alergias (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  tipo_alergia VARCHAR(100),
  descripcion TEXT,
  gravedad VARCHAR(50), -- leve, moderada, grave
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
);

-- Tabla de Triaje
CREATE TABLE IF NOT EXISTS triaje (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  asistente_id INTEGER,
  presion_arterial VARCHAR(50),
  temperatura DECIMAL(5,2),
  frecuencia_cardiaca INTEGER,
  frecuencia_respiratoria INTEGER,
  peso DECIMAL(6,2),
  altura DECIMAL(5,2),
  observaciones TEXT,
  prioridad VARCHAR(50), -- leve, moderado, grave
  signos_vitales_normales BOOLEAN,
  fecha_triaje TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  FOREIGN KEY (asistente_id) REFERENCES asistentes(id)
);

-- Tabla de Síntomas
CREATE TABLE IF NOT EXISTS sintomas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  categoria VARCHAR(100),
  tipo VARCHAR(100)
);

-- Tabla de Síntomas del Paciente
CREATE TABLE IF NOT EXISTS paciente_sintomas (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  sintoma_id INTEGER,
  sintoma_personalizado VARCHAR(255),
  severidad VARCHAR(50), -- leve, moderada, grave
  duracion VARCHAR(100),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  FOREIGN KEY (sintoma_id) REFERENCES sintomas(id)
);

-- Tabla de Pruebas Médicas
CREATE TABLE IF NOT EXISTS pruebas_medicas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  tipo VARCHAR(100), -- basica, especializada
  categoria VARCHAR(100),
  rango_normal VARCHAR(255)
);

-- Tabla de Pruebas Realizadas
CREATE TABLE IF NOT EXISTS pruebas_realizadas (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  prueba_id INTEGER,
  resultado TEXT,
  fecha_prueba DATE,
  archivo_url VARCHAR(500),
  interpretacion TEXT,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  FOREIGN KEY (prueba_id) REFERENCES pruebas_medicas(id)
);

-- Tabla de Diagnósticos
CREATE TABLE IF NOT EXISTS diagnosticos (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER NOT NULL,
  diagnostico_principal VARCHAR(255) NOT NULL,
  diagnosticos_diferenciales TEXT,
  confianza_ia DECIMAL(5,2), -- 0-100
  confirmado BOOLEAN DEFAULT FALSE,
  notas_medico TEXT,
  tratamiento_recomendado TEXT,
  fecha_diagnostico TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
  FOREIGN KEY (medico_id) REFERENCES medicos(id)
);

-- Tabla de Historial Médico
CREATE TABLE IF NOT EXISTS historial_medico (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  tipo_evento VARCHAR(100), -- diagnostico, prueba, triaje
  descripcion TEXT,
  evento_id INTEGER,
  fecha_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
);

-- Tabla de Archivos/Imágenes Médicas
CREATE TABLE IF NOT EXISTS archivos_medicos (
  id SERIAL PRIMARY KEY,
  paciente_id INTEGER NOT NULL,
  tipo_archivo VARCHAR(100), -- radiografia, ecografia, audiograma, etc
  url_archivo VARCHAR(500) NOT NULL,
  nombre_original VARCHAR(255),
  tamaño INTEGER,
  fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cargado_por INTEGER,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
);

-- Índices para optimización
CREATE INDEX idx_pacientes_dni ON pacientes(dni);
CREATE INDEX idx_triaje_paciente ON triaje(paciente_id);
CREATE INDEX idx_diagnosticos_paciente ON diagnosticos(paciente_id);
CREATE INDEX idx_paciente_sintomas ON paciente_sintomas(paciente_id);
CREATE INDEX idx_pruebas_realizadas_paciente ON pruebas_realizadas(paciente_id);
