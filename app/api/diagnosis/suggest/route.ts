import { NextRequest, NextResponse } from 'next/server'
import { 
  obtenerSintomásPaciente, 
  obtenerAlergiasPaciente, 
  obtenerUltimoTriaje,
  crearDiagnostico 
} from '@/lib/db-queries'
import { calculateDiagnosisSuggestion } from '@/lib/ml-diagnosis-engine'

export async function POST(request: NextRequest) {
  try {
    const { pacienteId, medicoId } = await request.json()

    if (!pacienteId || !medicoId) {
      return NextResponse.json(
        { error: 'Paciente ID y Médico ID requeridos' },
        { status: 400 }
      )
    }

    const [sintomas, alergias, triaje] = await Promise.all([
      obtenerSintomásPaciente(pacienteId),
      obtenerAlergiasPaciente(pacienteId),
      obtenerUltimoTriaje(pacienteId),
    ])

    if (!sintomas || sintomas.length === 0) {
      return NextResponse.json(
        { error: 'No hay síntomas registrados para este paciente' },
        { status: 400 }
      )
    }

    // Extract symptom names and allergy types
    const symptomNames = sintomas.map(s => s.nombre || s.sintoma_personalizado).filter(Boolean)
    const allergyTypes = alergias.map(a => a.tipo_alergia).filter(Boolean)

    // Calculate diagnosis suggestion
    const diagnosisSuggestion = calculateDiagnosisSuggestion(
      symptomNames,
      triaje,
      allergyTypes
    )

    return NextResponse.json(
      {
        success: true,
        diagnosticoSugerido: diagnosisSuggestion,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error suggesting diagnosis:', error)
    return NextResponse.json(
      { error: 'Error al generar sugerencia de diagnóstico' },
      { status: 500 }
    )
  }
}
