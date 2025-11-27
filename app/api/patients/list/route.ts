import { NextResponse } from 'next/server'
import { obtenerTodosPacientes } from '@/lib/db-queries'

export async function GET() {
  try {
    const pacientes = await obtenerTodosPacientes()
    return NextResponse.json({ success: true, pacientes })
  } catch (error) {
    console.error('[v0] Error fetching patients:', error)
    return NextResponse.json(
      { error: 'Error al obtener pacientes' },
      { status: 500 }
    )
  }
}
