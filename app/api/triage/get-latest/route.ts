import { obtenerUltimoTriaje } from '@/lib/db-queries'

export async function POST(request: Request) {
  try {
    const { pacienteId } = await request.json()

    if (!pacienteId) {
      return Response.json({ error: 'Paciente ID requerido' }, { status: 400 })
    }

    const triage = await obtenerUltimoTriaje(pacienteId)

    return Response.json({
      triage,
      success: true,
    })
  } catch (error) {
    console.error('[v0] Error getting latest triage:', error)
    return Response.json(
      { error: 'Error al obtener datos de triaje' },
      { status: 500 }
    )
  }
}
