import { NextRequest, NextResponse } from 'next/server'
import { registrarPruebaRealizada } from '@/lib/db-queries'

export async function POST(request: NextRequest) {
  try {
    const pruebaData = await request.json()

    const {
      pacienteId,
      pruebaId,
      resultado,
      fechaPrueba,
      interpretacion,
    } = pruebaData

    if (!pacienteId || !pruebaId) {
      return NextResponse.json(
        { error: 'Paciente ID y Prueba ID requeridos' },
        { status: 400 }
      )
    }

    const prueba = await registrarPruebaRealizada({
      pacienteId,
      pruebaId,
      resultado: resultado || '',
      fechaPrueba: fechaPrueba || new Date().toISOString().split('T')[0],
      interpretacion: interpretacion || '',
    })

    return NextResponse.json(
      { success: true, prueba },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating test result:', error)
    return NextResponse.json(
      { error: 'Error al registrar resultado' },
      { status: 500 }
    )
  }
}
