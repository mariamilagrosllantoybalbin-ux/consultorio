import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    const { email, contraseña, userType } = await request.json()

    console.log('[v0] Login attempt:', { email, userType })

    if (!email || !contraseña || !userType) {
      return NextResponse.json(
        { error: 'Email, contraseña y tipo de usuario requeridos' },
        { status: 400 }
      )
    }

    const validTypes = ['medico', 'asistente', 'administrador']
    if (!validTypes.includes(userType)) {
      return NextResponse.json(
        { error: 'Tipo de usuario inválido' },
        { status: 400 }
      )
    }

    let table = ''
    let idField = ''

    switch (userType) {
      case 'medico':
        table = 'medico'
        idField = 'id_medico'
        break
      case 'administrador':
        table = 'administrador'
        idField = 'id_admin'
        break
      case 'asistente':
        table = 'asistente'
        idField = 'id_asistente'
        break
    }

    console.log('[v0] Searching user in table:', table)

    const sql = `SELECT ${idField}, correo, contraseña, nombre FROM ${table} WHERE correo = ?`
    const results: any = await query(sql, [email])

    console.log('[v0] Query results:', results?.length || 0, 'users found')

    if (!results || results.length === 0) {
      console.log('[v0] User not found:', email)
      return NextResponse.json(
        { error: 'Email o contraseña incorrectos' },
        { status: 401 }
      )
    }

    const user = results[0]

    if (user.contraseña !== contraseña) {
      console.log('[v0] Wrong password for:', email)
      return NextResponse.json(
        { error: 'Email o contraseña incorrectos' },
        { status: 401 }
      )
    }

    const token = jwt.sign(
      {
        id: user[idField],
        email: user.correo,
        nombre: user.nombre,
        tipo: userType,
      },
      process.env.JWT_SECRET || 'dev-secret-change-in-production',
      { expiresIn: '24h' }
    )

    console.log('[v0] Login successful for:', email)

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user[idField],
          nombre: user.nombre,
          email: user.correo,
          tipo: userType,
        },
        token,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('[v0] Login error:', error)
    return NextResponse.json(
      { error: 'Error al iniciar sesión: ' + (error as any).message },
      { status: 500 }
    )
  }
}
