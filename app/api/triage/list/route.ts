import { type NextRequest, NextResponse } from "next/server"
import { obtenerTriajesPaciente } from "@/lib/db-queries"

export async function POST(request: NextRequest) {
  try {
    const { pacienteId } = await request.json()

    if (!pacienteId) {
      return NextResponse.json({ error: "ID del paciente requerido" }, { status: 400 })
    }

    const triajes = await obtenerTriajesPaciente(pacienteId)

    return NextResponse.json({ success: true, triajes }, { status: 200 })
  } catch (error) {
    console.error("[v0] Error listing triages:", error)
    return NextResponse.json({ success: false, error: "Error al obtener triajes" }, { status: 500 })
  }
}
