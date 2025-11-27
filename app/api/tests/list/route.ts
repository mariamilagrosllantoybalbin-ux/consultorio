import { NextRequest, NextResponse } from 'next/server'
import { obtenerPruebasMedicas } from '@/lib/db-queries'

export async function GET(request: NextRequest) {
  try {
    const tests = await obtenerPruebasMedicas()
    
    return NextResponse.json(
      { 
        success: true, 
        pruebasMedicas: tests 
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching tests:', error)
    return NextResponse.json(
      { error: 'Error al obtener pruebas médicas' },
      { status: 500 }
    )
  }
}
