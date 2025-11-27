import { NextResponse } from "next/server"
import { obtenerTodosMedicos } from "@/lib/db-queries"

export async function GET() {
  try {
    const medicos = await obtenerTodosMedicos()

    return NextResponse.json({
      success: true,
      medicos: medicos || [],
    })
  } catch (error) {
    console.error("[v0] Error fetching medicos:", error)
    return NextResponse.json({ success: false, error: "Error al obtener médicos", medicos: [] }, { status: 500 })
  }
}
