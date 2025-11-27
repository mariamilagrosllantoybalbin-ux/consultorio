import { NextRequest, NextResponse } from 'next/server'
import { crearDiagnostico } from '@/lib/db-queries'

export async function POST(request: NextRequest) {
  try {
    const diagnosticoData = await request.json()

    const { 
      pacienteId, 
      medicoId, 
      diagnosticoPrincipal, 
      diagnosticosAlternativos,
      confianzaIA,
      notasMedico,
      tratamientoRecomendado 
    } = diagnosticoData

    if (!pacienteId || !medicoId || !diagnosticoPrincipal) {
      return NextResponse.json(
        { error: 'Campos requeridos faltantes' },
        { status: 400 }
      )
    }

    const diagnostico = await crearDiagnostico({
      pacienteId,
      medicoId,
      diagnosticoPrincipal,
      diagnosticosAlternativos: diagnosticosAlternativos.join(', '),
      confianzaIA,
      notasMedico,
      tratamientoRecomendado,
    })

    return NextResponse.json(
      { success: true, diagnostico },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating diagnosis:', error)
    return NextResponse.json(
      { error: 'Error al guardar diagnóstico' },
      { status: 500 }
    )
  }
}
