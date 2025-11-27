import { NextRequest, NextResponse } from 'next/server'
import { actualizarPaciente } from '@/lib/db-queries'

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const pacienteId = parseInt(params.id)
    const data = await request.json()

    const resultado = await actualizarPaciente(pacienteId, data)

    return NextResponse.json(
      { success: true, paciente: resultado },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating patient:', error)
    return NextResponse.json(
      { error: 'Error al actualizar paciente' },
      { status: 500 }
    )
  }
}
