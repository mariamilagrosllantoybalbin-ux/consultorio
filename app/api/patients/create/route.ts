import { NextRequest, NextResponse } from 'next/server'
import { crearPaciente } from '@/lib/db-queries'

export async function POST(request: NextRequest) {
  try {
    const pacienteData = await request.json()

    const { 
      dni, 
      nombre, 
      apellido_paterno, 
      apellido_materno, 
      edad, 
      sexo, 
      email, 
      telefono, 
      direccion 
    } = pacienteData

    if (!dni || !nombre || !apellido_paterno) {
      return NextResponse.json(
        { error: 'DNI, nombre y apellido paterno son requeridos' },
        { status: 400 }
      )
    }

    const nuevoPaciente = await crearPaciente({
      dni,
      nombre,
      apellido_paterno,
      apellido_materno,
      edad: parseInt(edad) || null,
      sexo,
      email,
      telefono,
      direccion,
    })

    return NextResponse.json(
      {
        success: true,
        paciente: nuevoPaciente,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('[v0] Error creating patient:', error)
    
    if (error.message.includes('duplicate')) {
      return NextResponse.json(
        { error: 'El DNI ya existe en el sistema' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Error al crear paciente' },
      { status: 500 }
    )
  }
}
