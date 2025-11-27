// API endpoint to test database connection
import { NextRequest, NextResponse } from 'next/server'
import { testConnection, query } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const connectionOk = await testConnection()
    
    if (!connectionOk) {
      return NextResponse.json({
        status: 'error',
        message: 'No se pudo conectar a la base de datos'
      }, { status: 500 })
    }

    // Test each user table
    const medicoCount: any = await query('SELECT COUNT(*) as count FROM medico')
    const adminCount: any = await query('SELECT COUNT(*) as count FROM administrador')
    const asistenteCount: any = await query('SELECT COUNT(*) as count FROM asistente')

    return NextResponse.json({
      status: 'success',
      message: 'Conexión a base de datos exitosa',
      tables: {
        medico: medicoCount[0].count,
        administrador: adminCount[0].count,
        asistente: asistenteCount[0].count
      }
    })
  } catch (error) {
    console.error('[v0] DB test error:', error)
    return NextResponse.json({
      status: 'error',
      message: 'Error al probar conexión: ' + (error as any).message
    }, { status: 500 })
  }
}
