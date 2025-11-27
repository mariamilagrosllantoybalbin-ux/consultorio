import { query, execute } from "@/lib/db"

// ==================== PACIENTES ====================

export async function obtenerPacientePorDNI(dni: string) {
  try {
    const result = await query("SELECT * FROM paciente WHERE dni = ?", [dni])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo paciente por DNI:", error)
    throw error
  }
}

export async function obtenerTodosPacientes() {
  try {
    const result = await query("SELECT * FROM paciente ORDER BY id_paciente DESC")
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo pacientes:", error)
    throw error
  }
}

export async function crearPaciente(paciente: any) {
  try {
    const result = await execute(
      `INSERT INTO paciente (dni, nombre, apellido_paterno, apellido_materno, edad, sexo, telefono, direccion, fecha_registro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        paciente.dni,
        paciente.nombre,
        paciente.apellido_paterno || paciente.apellido || "",
        paciente.apellido_materno || "",
        paciente.edad || null,
        paciente.sexo || paciente.genero || "M",
        paciente.telefono || "",
        paciente.direccion || "",
      ],
    )
    return { id_paciente: result.insertId, ...paciente }
  } catch (error: any) {
    console.error("[v0] Error creando paciente:", error)
    if (error.code === "ER_DUP_ENTRY") {
      throw new Error("El DNI ya existe en el sistema")
    }
    throw error
  }
}

export async function obtenerPacientePorId(pacienteId: number) {
  try {
    const result = await query("SELECT * FROM paciente WHERE id_paciente = ?", [pacienteId])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo paciente:", error)
    throw error
  }
}

export async function actualizarPaciente(pacienteId: number, datos: any) {
  try {
    await execute(
      `UPDATE paciente SET 
        nombre = ?, 
        apellido_paterno = ?, 
        apellido_materno = ?, 
        edad = ?, 
        sexo = ?, 
        telefono = ?, 
        direccion = ? 
       WHERE id_paciente = ?`,
      [
        datos.nombre,
        datos.apellido_paterno,
        datos.apellido_materno,
        datos.edad,
        datos.sexo,
        datos.telefono,
        datos.direccion,
        pacienteId,
      ],
    )
    return { success: true, id_paciente: pacienteId }
  } catch (error) {
    console.error("[v0] Error actualizando paciente:", error)
    throw error
  }
}

// ==================== TRIAJE ====================

export async function crearTriaje(triaje: any) {
  try {
    const result = await execute(
      `INSERT INTO triage (
        id_paciente, 
        id_medico, 
        id_asistente, 
        presion_arterial, 
        temperatura, 
        frecuencia_cardiaca, 
        frecuencia_respiratoria, 
        peso, 
        altura, 
        saturacion_oxigeno, 
        observaciones,
        prioridad,
        fecha_triage
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        triaje.id_paciente,
        triaje.id_medico || null,
        triaje.id_asistente || null,
        triaje.presion_arterial || "",
        triaje.temperatura || null,
        triaje.frecuencia_cardiaca || null,
        triaje.frecuencia_respiratoria || null,
        triaje.peso || null,
        triaje.altura || null,
        triaje.saturacion_oxigeno || null,
        triaje.observaciones || "",
        triaje.prioridad || "leve",
      ],
    )
    console.log("[v0] Triaje creado con ID:", result.insertId)
    return { id_triage: result.insertId, ...triaje }
  } catch (error) {
    console.error("[v0] Error creando triaje:", error)
    throw error
  }
}

export async function obtenerUltimoTriaje(pacienteId: number) {
  try {
    const result = await query("SELECT * FROM triage WHERE id_paciente = ? ORDER BY fecha_triage DESC LIMIT 1", [
      pacienteId,
    ])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo último triaje:", error)
    throw error
  }
}

export async function obtenerTriajesPaciente(pacienteId: number) {
  try {
    const result = await query(
      `SELECT t.*, 
        m.nombre as medico_nombre, 
        m.apellido_paterno as medico_apellido,
        m.especialidad as medico_especialidad,
        a.nombre as asistente_nombre,
        a.apellido_paterno as asistente_apellido
       FROM triage t
       LEFT JOIN medico m ON t.id_medico = m.id_medico
       LEFT JOIN asistente a ON t.id_asistente = a.id_asistente
       WHERE t.id_paciente = ? 
       ORDER BY t.fecha_triage DESC`,
      [pacienteId],
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo triajes:", error)
    throw error
  }
}

export async function actualizarTriaje(triageId: number, datos: any) {
  try {
    await execute(
      `UPDATE triage SET 
        presion_arterial = ?,
        temperatura = ?,
        frecuencia_cardiaca = ?,
        frecuencia_respiratoria = ?,
        saturacion_oxigeno = ?,
        peso = ?,
        altura = ?,
        observaciones = ?,
        id_medico = ?,
        prioridad = ?
       WHERE id_triage = ?`,
      [
        datos.presion_arterial || null,
        datos.temperatura || null,
        datos.frecuencia_cardiaca || null,
        datos.frecuencia_respiratoria || null,
        datos.saturacion_oxigeno || null,
        datos.peso || null,
        datos.altura || null,
        datos.observaciones || null,
        datos.id_medico || null,
        datos.prioridad || "leve",
        triageId,
      ],
    )
    return { success: true, id_triage: triageId }
  } catch (error) {
    console.error("[v0] Error actualizando triaje:", error)
    throw error
  }
}

export async function eliminarTriaje(triageId: number) {
  try {
    // Primero eliminar diagnósticos relacionados
    await execute("DELETE FROM diagnostico WHERE id_triage = ?", [triageId])
    // Luego eliminar el triaje
    await execute("DELETE FROM triage WHERE id_triage = ?", [triageId])
    return { success: true }
  } catch (error) {
    console.error("[v0] Error eliminando triaje:", error)
    throw error
  }
}

// ==================== MÉDICOS ====================

export async function obtenerTodosMedicos() {
  try {
    const result = await query(
      "SELECT id_medico, dni, nombre, apellido_paterno, apellido_materno, especialidad FROM medico ORDER BY nombre ASC",
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo médicos:", error)
    throw error
  }
}

export async function obtenerMedicoPorId(medicoId: number) {
  try {
    const result = await query("SELECT * FROM medico WHERE id_medico = ?", [medicoId])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo médico:", error)
    throw error
  }
}

// ==================== ASISTENTES ====================

export async function obtenerAsistentePorId(asistenteId: number) {
  try {
    const result = await query("SELECT * FROM asistente WHERE id_asistente = ?", [asistenteId])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo asistente:", error)
    throw error
  }
}

export async function obtenerTodosAsistentes() {
  try {
    const result = await query(
      "SELECT id_asistente, dni, nombre, apellido_paterno, apellido_materno FROM asistente ORDER BY nombre ASC",
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo asistentes:", error)
    throw error
  }
}

// ==================== ALERGIAS ====================

export async function obtenerAlergiasPaciente(pacienteId: number) {
  try {
    const result = await query("SELECT * FROM alergias WHERE id_paciente = ? ORDER BY fecha_registro DESC", [
      pacienteId,
    ])
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo alergias:", error)
    throw error
  }
}

export async function crearAlergia(alergia: any) {
  try {
    const result = await execute(
      `INSERT INTO alergias (id_paciente, tipo_alergia, descripcion, gravedad, fecha_registro)
       VALUES (?, ?, ?, ?, NOW())`,
      [alergia.id_paciente, alergia.tipo_alergia, alergia.descripcion || "", alergia.gravedad || "leve"],
    )
    return { id_alergia: result.insertId, ...alergia }
  } catch (error) {
    console.error("[v0] Error creando alergia:", error)
    throw error
  }
}

export async function eliminarAlergia(alergiaId: number) {
  try {
    await execute("DELETE FROM alergias WHERE id_alergia = ?", [alergiaId])
    return { success: true }
  } catch (error) {
    console.error("[v0] Error eliminando alergia:", error)
    throw error
  }
}

// ==================== DIAGNÓSTICOS ====================

export async function crearDiagnosticoCompleto(diagnostico: {
  descripcion?: string
  diagnostico?: string
  tipo_examen: string
  archivo_imagenes?: string
  sintomas: string
  tratamiento?: string
  resultado_ml?: string
  diagnostico_final: string
  comentarios?: string
  id_medico: number
  id_triage: number
}) {
  try {
    const result = await execute(
      `INSERT INTO diagnostico (
        descripcion,
        diagnostico,
        tipo_examen,
        archivo_imagenes,
        sintomas,
        tratamiento,
        resultado_ml,
        diagnostico_final,
        comentarios,
        id_medico,
        id_triage,
        fecha_diagnostico,
        fecha_registro
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        diagnostico.descripcion || null,
        diagnostico.diagnostico || null,
        diagnostico.tipo_examen,
        diagnostico.archivo_imagenes || null,
        diagnostico.sintomas,
        diagnostico.tratamiento || null,
        diagnostico.resultado_ml || null,
        diagnostico.diagnostico_final,
        diagnostico.comentarios || null,
        diagnostico.id_medico,
        diagnostico.id_triage,
      ],
    )
    console.log("[v0] Diagnóstico completo creado con ID:", result.insertId)
    return { id_diagnostico: result.insertId, ...diagnostico }
  } catch (error) {
    console.error("[v0] Error creando diagnóstico completo:", error)
    throw error
  }
}

export async function obtenerSintomásPaciente(pacienteId: number) {
  try {
    const result = await query(
      `SELECT s.*, ts.nombre as nombre_sintoma 
       FROM sintomas s
       LEFT JOIN tipo_sintoma ts ON s.id_tipo_sintoma = ts.id_tipo_sintoma
       WHERE s.id_paciente = ? 
       ORDER BY s.fecha_registro DESC`,
      [pacienteId],
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo síntomas:", error)
    // Si la tabla no existe, retornar array vacío
    return []
  }
}

export async function obtenerDiagnosticosPaciente(pacienteId: number) {
  try {
    const result = await query(
      `SELECT d.*, 
        m.nombre as medico_nombre, 
        m.apellido_paterno as medico_apellido,
        m.especialidad as medico_especialidad,
        t.fecha_triage
       FROM diagnostico d
       LEFT JOIN medico m ON d.id_medico = m.id_medico
       LEFT JOIN triage t ON d.id_triage = t.id_triage
       WHERE t.id_paciente = ?
       ORDER BY d.fecha_diagnostico DESC`,
      [pacienteId],
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo diagnósticos del paciente:", error)
    throw error
  }
}

export async function actualizarDiagnostico(
  diagnosticoId: number,
  datos: Partial<{
    descripcion: string
    diagnostico: string
    tipo_examen: string
    archivo_imagenes: string
    sintomas: string
    tratamiento: string
    resultado_ml: string
    diagnostico_final: string
    comentarios: string
  }>,
) {
  try {
    const campos: string[] = []
    const valores: any[] = []

    if (datos.descripcion !== undefined) {
      campos.push("descripcion = ?")
      valores.push(datos.descripcion)
    }
    if (datos.diagnostico !== undefined) {
      campos.push("diagnostico = ?")
      valores.push(datos.diagnostico)
    }
    if (datos.tipo_examen !== undefined) {
      campos.push("tipo_examen = ?")
      valores.push(datos.tipo_examen)
    }
    if (datos.archivo_imagenes !== undefined) {
      campos.push("archivo_imagenes = ?")
      valores.push(datos.archivo_imagenes)
    }
    if (datos.sintomas !== undefined) {
      campos.push("sintomas = ?")
      valores.push(datos.sintomas)
    }
    if (datos.tratamiento !== undefined) {
      campos.push("tratamiento = ?")
      valores.push(datos.tratamiento)
    }
    if (datos.resultado_ml !== undefined) {
      campos.push("resultado_ml = ?")
      valores.push(datos.resultado_ml)
    }
    if (datos.diagnostico_final !== undefined) {
      campos.push("diagnostico_final = ?")
      valores.push(datos.diagnostico_final)
    }
    if (datos.comentarios !== undefined) {
      campos.push("comentarios = ?")
      valores.push(datos.comentarios)
    }

    if (campos.length === 0) {
      return { success: true, id_diagnostico: diagnosticoId }
    }

    valores.push(diagnosticoId)

    await execute(`UPDATE diagnostico SET ${campos.join(", ")} WHERE id_diagnostico = ?`, valores)

    return { success: true, id_diagnostico: diagnosticoId }
  } catch (error) {
    console.error("[v0] Error actualizando diagnóstico:", error)
    throw error
  }
}

// Mantener la función original para compatibilidad
export async function crearDiagnostico(diagnostico: any) {
  try {
    const result = await execute(
      `INSERT INTO diagnostico (id_triage, id_medico, diagnostico, descripcion, tratamiento, fecha_diagnostico)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        diagnostico.id_triage,
        diagnostico.id_medico || null,
        diagnostico.diagnostico || "",
        diagnostico.descripcion || "",
        diagnostico.tratamiento || "",
      ],
    )
    return { id_diagnostico: result.insertId, ...diagnostico }
  } catch (error) {
    console.error("[v0] Error creando diagnóstico:", error)
    throw error
  }
}

export async function obtenerDiagnosticosPorTriage(triageId: number) {
  try {
    const result = await query(
      `SELECT d.*, m.nombre as medico_nombre, m.apellido_paterno as medico_apellido
       FROM diagnostico d
       LEFT JOIN medico m ON d.id_medico = m.id_medico
       WHERE d.id_triage = ? 
       ORDER BY d.fecha_diagnostico DESC`,
      [triageId],
    )
    return result || []
  } catch (error) {
    console.error("[v0] Error obteniendo diagnósticos:", error)
    throw error
  }
}

// ==================== ADMINISTRADORES ====================

export async function obtenerAdminPorCorreo(correo: string) {
  try {
    const result = await query("SELECT * FROM administrador WHERE correo = ?", [correo])
    return result && result.length > 0 ? result[0] : null
  } catch (error) {
    console.error("[v0] Error obteniendo admin:", error)
    throw error
  }
}
