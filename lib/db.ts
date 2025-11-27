import mysql from "mysql2/promise"

let pool: mysql.Pool | null = null

export async function getPool(): Promise<mysql.Pool> {
  if (!pool) {
    const dbUrl = process.env.DATABASE_URL

    if (!dbUrl) {
      console.error("[v0] DATABASE_URL no está configurada")
      console.error("[v0] Formato esperado: mysql://usuario:contraseña@host:puerto/basededatos")
      console.error("[v0] Ejemplo: mysql://root:@localhost:3306/consultorio")
      throw new Error(
        "DATABASE_URL no está configurada. Agregue la variable en el panel de Vars con formato: mysql://root:@localhost:3306/consultorio",
      )
    }

    try {
      let host = "localhost"
      let user = "root"
      let password = ""
      let database = "consultorio"
      let port = 3306

      console.log("[v0] DATABASE_URL recibida:", dbUrl.replace(/:[^:@]*@/, ":****@"))

      // Formato: mysql://user:password@host:port/database
      if (dbUrl.startsWith("mysql://")) {
        const url = new URL(dbUrl)
        host = url.hostname || "localhost"
        user = url.username || "root"
        password = decodeURIComponent(url.password) || ""
        database = url.pathname.slice(1) || "consultorio"
        port = url.port ? Number.parseInt(url.port) : 3306
      } else {
        // Formato alternativo: host:port o solo host
        const parts = dbUrl.split(":")
        host = parts[0] || "localhost"
        port = parts[1] ? Number.parseInt(parts[1]) : 3306
      }

      console.log("[v0] Configuración MySQL:", { host, port, user, database, hasPassword: !!password })

      pool = mysql.createPool({
        host,
        user,
        password,
        database,
        port,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        connectTimeout: 10000,
      })

      // Probar la conexión
      console.log("[v0] Intentando conectar a MySQL...")
      const connection = await pool.getConnection()
      console.log("[v0] Conexión a MySQL exitosa!")
      console.log("[v0] Base de datos:", database)
      connection.release()
    } catch (error: any) {
      console.error("[v0] Error creando pool MySQL:", error.message)
      console.error("[v0] Código de error:", error.code)
      pool = null

      if (error.code === "ECONNREFUSED") {
        throw new Error(
          "No se puede conectar a MySQL. Verifica que MySQL/XAMPP esté ejecutándose en " +
            (process.env.DATABASE_URL || "localhost:3306"),
        )
      }
      if (error.code === "ER_ACCESS_DENIED_ERROR") {
        throw new Error("Acceso denegado a MySQL. Verifica usuario y contraseña en DATABASE_URL")
      }
      if (error.code === "ER_BAD_DB_ERROR") {
        throw new Error("La base de datos 'consultorio' no existe. Créala primero en phpMyAdmin")
      }

      throw new Error(`Error de conexión a MySQL: ${error.message}`)
    }
  }

  return pool
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  try {
    const pool = await getPool()
    const [rows] = await pool.execute(sql, params || [])
    return rows as T[]
  } catch (error: any) {
    console.error("[v0] Error ejecutando query:", sql)
    console.error("[v0] Parámetros:", params)
    console.error("[v0] Error:", error.message)
    throw error
  }
}

export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const results = await query<T>(sql, params)
  return results.length > 0 ? results[0] : null
}

export async function execute(sql: string, params?: any[]): Promise<mysql.ResultSetHeader> {
  try {
    const pool = await getPool()
    const [result] = await pool.execute(sql, params || [])
    return result as mysql.ResultSetHeader
  } catch (error: any) {
    console.error("[v0] Error ejecutando execute:", sql)
    console.error("[v0] Parámetros:", params)
    console.error("[v0] Error:", error.message)
    throw error
  }
}

export async function testConnection(): Promise<boolean> {
  try {
    await query("SELECT 1")
    console.log("[v0] Conexión a MySQL verificada")
    return true
  } catch (error: any) {
    console.error("[v0] Error de conexión a MySQL:", error.message)
    return false
  }
}
