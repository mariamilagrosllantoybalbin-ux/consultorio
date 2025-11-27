import { NextRequest, NextResponse } from 'next/server'
import { obtenerPacientePorDNI, crearPaciente, obtenerHistorialPaciente, obtenerAlergiasPaciente, obtenerUltimoTriaje } from '@/lib/db-queries'

export async function POST(request: NextRequest) {
  try {
    const { dni } = await request.json()

    if (!dni) {
      return NextResponse.json(
        { error: 'DNI requerido' },
        { status: 400 }
      )
    }

    const dniRegex = /^\d{8}[A-Z]$/
    if (!dniRegex.test(dni)) {
      return NextResponse.json(
        { error: 'Formato de DNI inválido' },
        { status: 400 }
      )
    }

    const paciente = await obtenerPacientePorDNI(dni)

    if (!paciente) {
      return NextResponse.json(
        { 
          existe: false, 
          mensaje: 'Paciente no encontrado. Registrar nuevo paciente.' 
        },
        { status: 200 }
      )
    }

    const historial = await obtenerHistorialPaciente(paciente.id)
    const alergias = await obtenerAlergiasPaciente(paciente.id)
    const ultimoTriaje = await obtenerUltimoTriaje(paciente.id)

    return NextResponse.json(
      {
        existe: true,
        paciente: {
          id: paciente.id,
          dni: paciente.dni,
          nombre: paciente.nombre,
          apellido: paciente.apellido,
          fechaNacimiento: paciente.fecha_nacimiento,
          genero: paciente.genero,
          email: paciente.email,
          telefono: paciente.telefono,
          direccion: paciente.direccion,
          ciudad: paciente.ciudad,
          pais: paciente.pais,
          fechaRegistro: paciente.fecha_registro,
        },
        historial: historial || [],
        alergias: alergias || [],
        ultimoTriaje: ultimoTriaje || null,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error validating patient:', error)
    return NextResponse.json(
      { error: 'Error al validar paciente' },
      { status: 500 }
    )
  }
}
