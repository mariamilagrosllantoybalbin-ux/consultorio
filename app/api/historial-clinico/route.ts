import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

// API para obtener el historial clínico de un paciente por DNI
export async function POST(request: NextRequest) {
  try {
    const { dni } = await request.json()

    if (!dni || dni.trim() === "") {
      return NextResponse.json({ error: "El DNI es requerido" }, { status: 400 })
    }

    // Buscar paciente por DNI
    const pacientes = await query<{
      id_paciente: number
      dni: string
      nombre: string
      apellido_paterno: string
      apellido_materno: string
      edad: number
      sexo: string
      direccion: string
      telefono: string
      fecha_registro: string
    }>(`SELECT * FROM paciente WHERE dni = ?`, [dni.trim()])

    if (!pacientes || pacientes.length === 0) {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    const paciente = pacientes[0]

    // Obtener todos los diagnósticos del paciente ordenados por fecha
    const diagnosticos = await query(
      `SELECT 
        d.id_diagnostico,
        d.descripcion,
        d.diagnostico,
        d.tipo_examen,
        d.sintomas,
        d.tratamiento,
        d.resultado_ml,
        d.diagnostico_final,
        d.comentarios,
        d.fecha_diagnostico,
        d.fecha_registro,
        m.nombre as medico_nombre,
        m.apellido_paterno as medico_apellido,
        m.especialidad as medico_especialidad,
        t.presion_arterial,
        t.frecuencia_cardiaca,
        t.frecuencia_respiratoria,
        t.temperatura,
        t.saturacion_oxigeno,
        t.peso,
        t.altura,
        t.prioridad as triaje_prioridad,
        t.observaciones as triaje_observaciones,
        t.fecha_triage
       FROM diagnostico d
       LEFT JOIN medico m ON d.id_medico = m.id_medico
       LEFT JOIN triage t ON d.id_triage = t.id_triage
       WHERE d.id_paciente = ?
       ORDER BY d.fecha_diagnostico DESC`,
      [paciente.id_paciente],
    )

    // Obtener alergias del paciente
    const alergias = await query(`SELECT tipo_alergia, descripcion, gravedad FROM alergias WHERE id_paciente = ?`, [
      paciente.id_paciente,
    ])

    // Estadísticas del historial
    const estadisticas = {
      total_consultas: diagnosticos.length,
      primera_consulta: diagnosticos.length > 0 ? diagnosticos[diagnosticos.length - 1].fecha_diagnostico : null,
      ultima_consulta: diagnosticos.length > 0 ? diagnosticos[0].fecha_diagnostico : null,
    }

    return NextResponse.json({
      success: true,
      paciente,
      historial: diagnosticos,
      alergias,
      estadisticas,
    })
  } catch (error: any) {
    console.error("[v0] Error obteniendo historial clínico:", error)
    return NextResponse.json({ error: "Error al obtener el historial clínico" }, { status: 500 })
  }
}
