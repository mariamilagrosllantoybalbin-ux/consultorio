import { type NextRequest, NextResponse } from "next/server"
import { eliminarAlergia } from "@/lib/db-queries"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const alergiaId = Number.parseInt(id)

    if (!alergiaId) {
      return NextResponse.json({ success: false, error: "ID de alergia inválido" }, { status: 400 })
    }

    await eliminarAlergia(alergiaId)

    return NextResponse.json({ success: true, message: "Alergia eliminada correctamente" })
  } catch (error) {
    console.error("[v0] Error deleting alergia:", error)
    return NextResponse.json({ success: false, error: "Error al eliminar alergia" }, { status: 500 })
  }
}
