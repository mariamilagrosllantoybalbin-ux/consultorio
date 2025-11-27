import { NextResponse } from "next/server"
import { query, testConnection } from "@/lib/db"

export async function GET() {
  const results: any = {
    timestamp: new Date().toISOString(),
    connection: false,
    database_url_configured: !!process.env.DATABASE_URL,
    tables: {},
    errors: [],
  }

  // Check if DATABASE_URL is configured
  if (!process.env.DATABASE_URL) {
    results.errors.push("DATABASE_URL no está configurada. Ve a la sección 'Vars' en v0 y agrégala.")
    return NextResponse.json(results, { status: 500 })
  }

  // Test connection
  try {
    const connected = await testConnection()
    results.connection = connected

    if (!connected) {
      results.errors.push("No se pudo conectar a MySQL. Verifica que MySQL esté corriendo.")
      return NextResponse.json(results, { status: 500 })
    }
  } catch (error: any) {
    results.errors.push(`Error de conexión: ${error.message}`)
    return NextResponse.json(results, { status: 500 })
  }

  // Test each table
  const tables = ["paciente", "medico", "asistente", "administrador", "triage", "alergias", "diagnostico"]

  for (const table of tables) {
    try {
      const rows = await query(`SELECT COUNT(*) as count FROM ${table}`)
      results.tables[table] = {
        exists: true,
        count: (rows as any[])[0]?.count || 0,
      }
    } catch (error: any) {
      results.tables[table] = {
        exists: false,
        error: error.message,
      }
    }
  }

  // Get sample data from medico table
  try {
    const medicos = await query("SELECT id_medico, nombre, apellido_paterno, especialidad FROM medico LIMIT 5")
    results.sample_medicos = medicos
  } catch (error: any) {
    results.sample_medicos_error = error.message
  }

  // Get sample data from paciente table
  try {
    const pacientes = await query("SELECT id_paciente, dni, nombre, apellido_paterno FROM paciente LIMIT 5")
    results.sample_pacientes = pacientes
  } catch (error: any) {
    results.sample_pacientes_error = error.message
  }

  return NextResponse.json(results)
}
