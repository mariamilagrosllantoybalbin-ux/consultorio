import { type NextRequest, NextResponse } from "next/server"
import { obtenerPacientePorDNI } from "@/lib/db-queries"

export async function GET(request: NextRequest, { params }: { params: Promise<{ dni: string }> }) {
  try {
    const { dni } = await params

    if (!dni || dni.trim() === "") {
      return NextResponse.json({ error: "DNI es requerido" }, { status: 400 })
    }

    const paciente = await obtenerPacientePorDNI(dni)

    if (!paciente) {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      paciente,
    })
  } catch (error: any) {
    console.error("[v0] Error obteniendo paciente por DNI:", error)
    return NextResponse.json({ error: "Error al buscar paciente" }, { status: 500 })
  }
}
