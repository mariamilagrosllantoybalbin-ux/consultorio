import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const triageId = Number.parseInt(id)
    const data = await request.json()

    let prioridad = data.prioridad || "leve"
    const temp = Number.parseFloat(data.temperatura) || 0
    const fc = Number.parseInt(data.frecuencia_cardiaca) || 0
    const sat = Number.parseInt(data.saturacion_oxigeno) || 100

    if (!data.prioridad) {
      if (temp >= 39 || fc >= 120 || sat < 90) {
        prioridad = "grave"
      } else if (temp >= 38 || fc >= 100 || sat < 94) {
        prioridad = "moderado"
      }
    }

    await query(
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
        data.presion_arterial || null,
        data.temperatura ? Number.parseFloat(data.temperatura) : null,
        data.frecuencia_cardiaca ? Number.parseInt(data.frecuencia_cardiaca) : null,
        data.frecuencia_respiratoria ? Number.parseInt(data.frecuencia_respiratoria) : null,
        data.saturacion_oxigeno ? Number.parseInt(data.saturacion_oxigeno) : null,
        data.peso ? Number.parseFloat(data.peso) : null,
        data.altura ? Number.parseFloat(data.altura) : null,
        data.observaciones || null,
        data.id_medico ? Number.parseInt(data.id_medico) : null,
        prioridad,
        triageId,
      ],
    )

    return NextResponse.json(
      {
        success: true,
        message: "Triaje actualizado correctamente",
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Error updating triage:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error al actualizar triaje: " + (error as Error).message,
      },
      { status: 500 },
    )
  }
}
