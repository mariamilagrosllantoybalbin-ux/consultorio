-- =====================================================
-- SCRIPT PARA AGREGAR id_paciente A LA TABLA diagnostico
-- Ejecutar en phpMyAdmin para actualizar la estructura
-- =====================================================

USE consultorio;

-- Agregar columna id_paciente a la tabla diagnostico
ALTER TABLE diagnostico 
ADD COLUMN id_paciente INT(11) NULL AFTER id_diagnostico;

-- Agregar la clave foránea
ALTER TABLE diagnostico 
ADD CONSTRAINT fk_diagnostico_paciente 
FOREIGN KEY (id_paciente) REFERENCES paciente(id_paciente) ON DELETE CASCADE;

-- Crear índice para optimizar búsquedas por paciente
CREATE INDEX idx_diagnostico_paciente ON diagnostico(id_paciente);

-- Actualizar los diagnósticos existentes para asignar el id_paciente desde el triaje
UPDATE diagnostico d
INNER JOIN triage t ON d.id_triage = t.id_triage
SET d.id_paciente = t.id_paciente
WHERE d.id_paciente IS NULL;

-- Verificar la estructura actualizada
DESCRIBE diagnostico;

-- Verificar que se actualizaron correctamente
SELECT 'Diagnósticos actualizados' AS mensaje, COUNT(*) AS total 
FROM diagnostico 
WHERE id_paciente IS NOT NULL;
