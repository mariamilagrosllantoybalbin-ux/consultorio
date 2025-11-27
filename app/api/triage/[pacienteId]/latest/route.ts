import { type NextRequest, NextResponse } from "next/server"
import { obtenerUltimoTriaje } from "@/lib/db-queries"

export async function GET(request: NextRequest, { params }: { params: Promise<{ pacienteId: string }> }) {
  try {
    const { pacienteId } = await params
    const id = Number.parseInt(pacienteId)

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID de paciente inválido" }, { status: 400 })
    }

    const triage = await obtenerUltimoTriaje(id)

    if (!triage) {
      return NextResponse.json({ error: "No se encontró triaje para este paciente", triage: null }, { status: 404 })
    }

    return NextResponse.json({ triage })
  } catch (error: any) {
    console.error("[v0] Error obteniendo último triaje:", error)
    return NextResponse.json({ error: "Error al obtener el triaje" }, { status: 500 })
  }
}
