import { type NextRequest, NextResponse } from "next/server"
import { execute, query } from "@/lib/db"

export async function POST(request: NextRequest) {
  console.log("[v0] === INICIO API CREAR DIAGNÓSTICO ===")

  try {
    const data = await request.json()
    console.log("[v0] Datos recibidos:", JSON.stringify(data, null, 2))

    const {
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
      id_paciente,
    } = data

    console.log("[v0] Valores extraídos:", {
      id_medico,
      id_triage,
      id_paciente,
      tipo_examen,
      sintomas: sintomas?.substring(0, 50),
    })

    // Validaciones básicas
    if (!id_medico || !id_triage) {
      console.log("[v0] ERROR: Faltan id_medico o id_triage")
      return NextResponse.json({ error: "ID de médico y triaje son requeridos" }, { status: 400 })
    }

    if (!tipo_examen) {
      console.log("[v0] ERROR: Falta tipo_examen")
      return NextResponse.json({ error: "El tipo de examen es requerido" }, { status: 400 })
    }

    if (!sintomas || sintomas.trim() === "") {
      console.log("[v0] ERROR: Faltan síntomas")
      return NextResponse.json({ error: "Los síntomas son requeridos" }, { status: 400 })
    }

    if (!diagnostico_final || diagnostico_final.trim() === "") {
      console.log("[v0] ERROR: Falta diagnóstico final")
      return NextResponse.json({ error: "El diagnóstico final es requerido" }, { status: 400 })
    }

    // Verificar que el triaje existe y obtener el id_paciente si no se proporcionó
    console.log("[v0] Buscando triaje con ID:", id_triage)
    const triageData = await query<{ id_triage: number; id_paciente: number }>(
      "SELECT id_triage, id_paciente FROM triage WHERE id_triage = ?",
      [id_triage],
    )
    console.log("[v0] Resultado búsqueda triaje:", triageData)

    if (!triageData || triageData.length === 0) {
      console.log("[v0] ERROR: Triaje no encontrado")
      return NextResponse.json({ error: "El triaje especificado no existe" }, { status: 400 })
    }

    const pacienteId = id_paciente || triageData[0].id_paciente
    console.log("[v0] ID Paciente a usar:", pacienteId)

    if (!pacienteId) {
      console.log("[v0] ERROR: No se pudo determinar el paciente")
      return NextResponse.json({ error: "No se pudo determinar el paciente" }, { status: 400 })
    }

    // Verificar que el médico existe
    console.log("[v0] Verificando médico con ID:", id_medico)
    const medicoExists = await query("SELECT id_medico FROM medico WHERE id_medico = ?", [id_medico])
    console.log("[v0] Médico encontrado:", medicoExists)

    if (!medicoExists || medicoExists.length === 0) {
      console.log("[v0] ERROR: Médico no encontrado")
      return NextResponse.json({ error: "El médico especificado no existe" }, { status: 400 })
    }

    console.log("[v0] Ejecutando INSERT en tabla diagnostico...")
    const insertParams = [
      pacienteId,
      descripcion || null,
      diagnostico || null,
      tipo_examen,
      archivo_imagenes || null,
      sintomas,
      tratamiento || null,
      resultado_ml || null,
      diagnostico_final,
      comentarios || null,
      id_medico,
      id_triage,
    ]
    console.log("[v0] Parámetros INSERT:", insertParams)

    const result = await execute(
      `INSERT INTO diagnostico (
        id_paciente,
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
        fecha_diagnostico
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      insertParams,
    )

    console.log("[v0] INSERT exitoso! ID generado:", result.insertId)

    // Obtener el diagnóstico recién creado con datos del paciente
    const newDiagnostico = await query(
      `SELECT d.*, 
        m.nombre as medico_nombre, 
        m.apellido_paterno as medico_apellido,
        m.especialidad as medico_especialidad,
        p.nombre as paciente_nombre,
        p.apellido_paterno as paciente_apellido,
        p.dni as paciente_dni
       FROM diagnostico d
       LEFT JOIN medico m ON d.id_medico = m.id_medico
       LEFT JOIN paciente p ON d.id_paciente = p.id_paciente
       WHERE d.id_diagnostico = ?`,
      [result.insertId],
    )

    console.log("[v0] Diagnóstico creado:", newDiagnostico[0])
    console.log("[v0] === FIN API CREAR DIAGNÓSTICO (ÉXITO) ===")

    return NextResponse.json(
      {
        success: true,
        message: "Diagnóstico creado exitosamente",
        diagnostico: newDiagnostico[0] || { id_diagnostico: result.insertId },
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("[v0] === ERROR EN API CREAR DIAGNÓSTICO ===")
    console.error("[v0] Error completo:", error)
    console.error("[v0] Mensaje:", error.message)
    console.error("[v0] Código:", error.code)
    console.error("[v0] SQL State:", error.sqlState)

    // Manejo de errores específicos
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return NextResponse.json(
        { error: "El médico, paciente o triaje especificado no existe en la base de datos" },
        { status: 400 },
      )
    }

    if (error.code === "ECONNREFUSED") {
      return NextResponse.json(
        { error: "No se puede conectar a la base de datos MySQL. Verifica que MySQL esté ejecutándose." },
        { status: 500 },
      )
    }

    return NextResponse.json(
      {
        error: "Error al crear el diagnóstico: " + error.message,
        code: error.code,
      },
      { status: 500 },
    )
  }
}
