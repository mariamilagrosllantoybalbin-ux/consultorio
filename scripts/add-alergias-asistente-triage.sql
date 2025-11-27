-- Crear tabla de alergias si no existe
CREATE TABLE IF NOT EXISTS alergias (
  id_alergia INT(11) PRIMARY KEY AUTO_INCREMENT,
  id_paciente INT(11) NOT NULL,
  tipo_alergia VARCHAR(100) NOT NULL,
  descripcion TEXT,
  gravedad ENUM('leve', 'moderada', 'grave') DEFAULT 'leve',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente) ON DELETE CASCADE
);

-- Agregar columna id_asistente a la tabla triage si no existe
ALTER TABLE triage ADD COLUMN IF NOT EXISTS id_asistente INT(11) NULL;
ALTER TABLE triage ADD CONSTRAINT fk_triage_asistente FOREIGN KEY (id_asistente) REFERENCES asistente(id_asistente);

-- Índice para mejorar rendimiento de búsquedas de alergias
CREATE INDEX IF NOT EXISTS idx_alergias_paciente ON alergias(id_paciente);
