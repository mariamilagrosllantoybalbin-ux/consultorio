"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, Database, RefreshCw, Server, Table, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface TestResult {
  timestamp: string
  connection: boolean
  database_url_configured: boolean
  tables: Record<string, { exists: boolean; count?: number; error?: string }>
  errors: string[]
  sample_medicos?: any[]
  sample_pacientes?: any[]
}

export default function TestDBPage() {
  const [result, setResult] = useState<TestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runTest = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/test-db")
      const data = await response.json()
      setResult(data)
    } catch (err: any) {
      setError(err.message || "Error al conectar")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runTest()
  }, [])

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Test de Conexión MySQL</h1>
              <p className="text-muted-foreground">Verifica la conexión a tu base de datos "consultorio"</p>
            </div>
          </div>
          <Button onClick={runTest} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Probando..." : "Probar Conexión"}
          </Button>
        </div>

        {error && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Error de Conexión
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{error}</p>
            </CardContent>
          </Card>
        )}

        {result && (
          <>
            {/* Estado de Conexión */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Estado de Conexión
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span>DATABASE_URL Configurada</span>
                    {result.database_url_configured ? (
                      <Badge className="bg-green-500">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Sí
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <AlertCircle className="h-3 w-3 mr-1" /> No
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span>Conexión MySQL</span>
                    {result.connection ? (
                      <Badge className="bg-green-500">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Conectado
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <AlertCircle className="h-3 w-3 mr-1" /> Desconectado
                      </Badge>
                    )}
                  </div>
                </div>

                {result.errors.length > 0 && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                    <h4 className="font-semibold text-destructive mb-2">Errores:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {result.errors.map((err, i) => (
                        <li key={i} className="text-sm text-destructive">
                          {err}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Estado de Tablas */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Table className="h-5 w-5" />
                  Estado de Tablas
                </CardTitle>
                <CardDescription>Verificación de las tablas en la base de datos "consultorio"</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(result.tables).map(([table, info]) => (
                    <div
                      key={table}
                      className={`p-3 rounded-lg border ${info.exists ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{table}</span>
                        {info.exists ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      {info.exists && <p className="text-sm text-muted-foreground mt-1">{info.count} registros</p>}
                      {info.error && <p className="text-xs text-red-600 mt-1">{info.error}</p>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Datos de Muestra - Médicos */}
            {result.sample_medicos && result.sample_medicos.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Médicos Registrados (Muestra)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">ID</th>
                          <th className="text-left p-2">Nombre</th>
                          <th className="text-left p-2">Apellido</th>
                          <th className="text-left p-2">Especialidad</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.sample_medicos.map((medico: any) => (
                          <tr key={medico.id_medico} className="border-b">
                            <td className="p-2">{medico.id_medico}</td>
                            <td className="p-2">{medico.nombre}</td>
                            <td className="p-2">{medico.apellido_paterno}</td>
                            <td className="p-2">{medico.especialidad || "N/A"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Datos de Muestra - Pacientes */}
            {result.sample_pacientes && result.sample_pacientes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Pacientes Registrados (Muestra)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">ID</th>
                          <th className="text-left p-2">DNI</th>
                          <th className="text-left p-2">Nombre</th>
                          <th className="text-left p-2">Apellido</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.sample_pacientes.map((paciente: any) => (
                          <tr key={paciente.id_paciente} className="border-b">
                            <td className="p-2">{paciente.id_paciente}</td>
                            <td className="p-2">{paciente.dni}</td>
                            <td className="p-2">{paciente.nombre}</td>
                            <td className="p-2">{paciente.apellido_paterno}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Instrucciones */}
            <Card>
              <CardHeader>
                <CardTitle>Instrucciones para Conectar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-semibold text-amber-800 mb-2">Importante: v0 no puede conectar a localhost</h4>
                  <p className="text-sm text-amber-700">
                    v0 se ejecuta en la nube, por lo que no puede acceder a tu MySQL local directamente. Para probar con
                    tu base de datos local:
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      1
                    </span>
                    <div>
                      <p className="font-medium">Descarga el proyecto</p>
                      <p className="text-sm text-muted-foreground">
                        Clic en los 3 puntos arriba → "Download ZIP" o conecta a GitHub
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      2
                    </span>
                    <div>
                      <p className="font-medium">Instala dependencias</p>
                      <code className="text-sm bg-muted px-2 py-1 rounded">npm install</code>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      3
                    </span>
                    <div>
                      <p className="font-medium">Crea archivo .env.local</p>
                      <code className="text-sm bg-muted px-2 py-1 rounded block mt-1">
                        DATABASE_URL=mysql://root:@localhost:3306/consultorio
                      </code>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      4
                    </span>
                    <div>
                      <p className="font-medium">Ejecuta el proyecto</p>
                      <code className="text-sm bg-muted px-2 py-1 rounded">npm run dev</code>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      5
                    </span>
                    <div>
                      <p className="font-medium">Abre en el navegador</p>
                      <code className="text-sm bg-muted px-2 py-1 rounded">http://localhost:3000</code>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
