import { type NextRequest, NextResponse } from "next/server"
import { obtenerPacientePorDNI } from "@/lib/db-queries"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dni = searchParams.get("dni")

    if (!dni) {
      return NextResponse.json({ error: "DNI es requerido" }, { status: 400 })
    }

    console.log("[v0] Buscando paciente por DNI (GET):", dni)
    const paciente = await obtenerPacientePorDNI(dni)

    if (!paciente) {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ success: true, paciente })
  } catch (error: any) {
    console.error("[v0] Error searching patient (GET):", error)
    return NextResponse.json(
      { error: "Error al buscar paciente: " + (error.message || "Error de conexión") },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dni } = body

    if (!dni) {
      return NextResponse.json({ error: "DNI es requerido" }, { status: 400 })
    }

    console.log("[v0] Buscando paciente por DNI (POST):", dni)
    const paciente = await obtenerPacientePorDNI(dni)

    if (!paciente) {
      return NextResponse.json({ error: "Paciente no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ success: true, paciente })
  } catch (error: any) {
    console.error("[v0] Error searching patient (POST):", error)
    return NextResponse.json(
      { error: "Error al buscar paciente: " + (error.message || "Error de conexión") },
      { status: 500 },
    )
  }
}
