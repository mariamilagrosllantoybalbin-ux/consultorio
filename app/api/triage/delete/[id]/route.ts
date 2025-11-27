import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const triageId = Number.parseInt(id)

    if (!triageId) {
      return NextResponse.json({ success: false, error: "ID de triaje inválido" }, { status: 400 })
    }

    await query("DELETE FROM triage WHERE id_triage = ?", [triageId])

    return NextResponse.json({ success: true, message: "Triaje eliminado correctamente" }, { status: 200 })
  } catch (error) {
    console.error("[v0] Error deleting triage:", error)
    return NextResponse.json({ success: false, error: "Error al eliminar triaje" }, { status: 500 })
  }
}
