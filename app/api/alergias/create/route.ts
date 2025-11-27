import { type NextRequest, NextResponse } from "next/server"
import { crearAlergia } from "@/lib/db-queries"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const alergiaData = {
      id_paciente: data.pacienteId || data.id_paciente,
      tipo_alergia: data.tipoAlergia || data.tipo_alergia,
      descripcion: data.descripcion || "",
      gravedad: data.gravedad || "leve",
    }

    if (!alergiaData.id_paciente || !alergiaData.tipo_alergia) {
      return NextResponse.json(
        { success: false, error: "ID del paciente y tipo de alergia requeridos" },
        { status: 400 },
      )
    }

    const result = await crearAlergia(alergiaData)

    return NextResponse.json(
      {
        success: true,
        alergia: result,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Error creating alergia:", error)
    return NextResponse.json({ success: false, error: "Error al crear alergia" }, { status: 500 })
  }
}
