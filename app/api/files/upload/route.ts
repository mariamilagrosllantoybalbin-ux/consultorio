import { NextRequest, NextResponse } from 'next/server'
import { guardarArchivoMedico } from '@/lib/db-queries'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const pacienteId = formData.get('pacienteId') as string
    const tipo = formData.get('tipo') as string

    if (!file || !pacienteId || !tipo) {
      return NextResponse.json(
        { error: 'Archivo, ID paciente y tipo son requeridos' },
        { status: 400 }
      )
    }

    const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/tiff', 'application/pdf']

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Archivo demasiado grande (máx 50MB)' },
        { status: 400 }
      )
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipo de archivo no permitido. Permitidos: JPG, PNG, TIFF, PDF' },
        { status: 400 }
      )
    }

    const fileUrl = `/medical-files/${Date.now()}-${file.name}`
    const archivoGuardado = await guardarArchivoMedico({
      id_paciente: parseInt(pacienteId),
      tipo_archivo: tipo,
      url_archivo: fileUrl,
      nombre_original: file.name,
      tamaño: file.size,
    })

    return NextResponse.json(
      {
        success: true,
        archivo: archivoGuardado,
        url: fileUrl,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[v0] Error uploading file:', error)
    return NextResponse.json(
      { error: 'Error al cargar archivo' },
      { status: 500 }
    )
  }
}
