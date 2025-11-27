import { type NextRequest, NextResponse } from "next/server"
import { obtenerAlergiasPaciente } from "@/lib/db-queries"

export async function POST(request: NextRequest) {
  try {
    const { pacienteId } = await request.json()

    if (!pacienteId) {
      return NextResponse.json({ success: false, error: "ID del paciente requerido" }, { status: 400 })
    }

    const alergias = await obtenerAlergiasPaciente(pacienteId)

    return NextResponse.json({
      success: true,
      alergias: alergias || [],
    })
  } catch (error) {
    console.error("[v0] Error fetching alergias:", error)
    return NextResponse.json({ success: false, error: "Error al obtener alergias", alergias: [] }, { status: 500 })
  }
}
