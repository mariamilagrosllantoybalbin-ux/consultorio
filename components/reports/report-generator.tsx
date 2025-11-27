"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Printer,
  Lock,
  Search,
  User,
  FileText,
  Calendar,
  Stethoscope,
  Activity,
  Loader2,
  AlertCircle,
  History,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ReportGeneratorProps {
  role: "medico" | "asistente" | "admin"
}

interface Paciente {
  id_paciente: number
  dni: string
  nombre: string
  apellido_paterno: string
  apellido_materno: string
  edad: number
  sexo: string
  direccion: string
  telefono: string
  fecha_registro: string
}

interface DiagnosticoHistorial {
  id_diagnostico: number
  descripcion: string
  diagnostico: string
  tipo_examen: string
  sintomas: string
  tratamiento: string
  resultado_ml: string
  diagnostico_final: string
  comentarios: string
  fecha_diagnostico: string
  fecha_registro: string
  medico_nombre: string
  medico_apellido: string
  medico_especialidad: string
  presion_arterial: string
  frecuencia_cardiaca: number
  frecuencia_respiratoria: number
  temperatura: number
  saturacion_oxigeno: number
  peso: number
  altura: number
  triaje_prioridad: string
  triaje_observaciones: string
  fecha_triage: string
}

interface Alergia {
  tipo_alergia: string
  descripcion: string
  gravedad: string
}

interface Estadisticas {
  total_consultas: number
  primera_consulta: string | null
  ultima_consulta: string | null
}

export function ReportGenerator({ role }: ReportGeneratorProps) {
  const [tabActiva, setTabActiva] = useState("historial")

  // Estado para historial clínico
  const [dniHistorial, setDniHistorial] = useState("")
  const [buscandoHistorial, setBuscandoHistorial] = useState(false)
  const [errorHistorial, setErrorHistorial] = useState("")
  const [pacienteHistorial, setPacienteHistorial] = useState<Paciente | null>(null)
  const [historialClinico, setHistorialClinico] = useState<DiagnosticoHistorial[]>([])
  const [alergias, setAlergias] = useState<Alergia[]>([])
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null)
  const [diagnosticoSeleccionado, setDiagnosticoSeleccionado] = useState<DiagnosticoHistorial | null>(null)

  // Buscar historial clínico por DNI
  const buscarHistorialClinico = async () => {
    if (!dniHistorial.trim()) {
      setErrorHistorial("Ingrese un DNI válido")
      return
    }

    setBuscandoHistorial(true)
    setErrorHistorial("")
    setPacienteHistorial(null)
    setHistorialClinico([])
    setAlergias([])
    setEstadisticas(null)
    setDiagnosticoSeleccionado(null)

    try {
      const response = await fetch("/api/historial-clinico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: dniHistorial.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        setErrorHistorial(data.error || "Error al buscar historial")
        return
      }

      setPacienteHistorial(data.paciente)
      setHistorialClinico(data.historial || [])
      setAlergias(data.alergias || [])
      setEstadisticas(data.estadisticas)
    } catch (error) {
      console.error("[v0] Error buscando historial:", error)
      setErrorHistorial("Error de conexión. Verifique la conexión a la base de datos.")
    } finally {
      setBuscandoHistorial(false)
    }
  }

  const formatearFecha = (fecha: string) => {
    if (!fecha) return "N/A"
    return new Date(fecha).toLocaleDateString("es-PE", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatearFechaCorta = (fecha: string) => {
    if (!fecha) return "N/A"
    return new Date(fecha).toLocaleDateString("es-PE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad?.toLowerCase()) {
      case "grave":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "moderado":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      default:
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    }
  }

  const getGravedadColor = (gravedad: string) => {
    switch (gravedad?.toLowerCase()) {
      case "grave":
        return "destructive"
      case "moderada":
        return "secondary"
      default:
        return "outline"
    }
  }

  // Imprimir historial
  const imprimirHistorial = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Reportes e Historial Clínico</h2>
        <p className="text-muted-foreground">Consulte el historial clínico de pacientes y genere reportes médicos</p>
      </div>

      <Tabs value={tabActiva} onValueChange={setTabActiva} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12">
          <TabsTrigger value="historial" className="text-base flex items-center gap-2">
            <History className="w-4 h-4" />
            Historial Clínico
          </TabsTrigger>
          <TabsTrigger value="reportes" className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Reportes
          </TabsTrigger>
        </TabsList>

        {/* Tab de Historial Clínico */}
        <TabsContent value="historial" className="space-y-6 mt-6">
          {/* Búsqueda por DNI */}
          <Card className="border-2">
            <CardHeader className="pb-4 bg-gradient-to-r from-primary/5 to-primary/10">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Search className="w-5 h-5 text-primary" />
                Buscar Historial Clínico
              </CardTitle>
              <CardDescription>Ingrese el DNI del paciente para ver su historial clínico completo</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ingrese DNI del paciente (ej: 12345678)"
                  value={dniHistorial}
                  onChange={(e) => setDniHistorial(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && buscarHistorialClinico()}
                  className="flex-1 h-12 text-lg"
                />
                <Button onClick={buscarHistorialClinico} disabled={buscandoHistorial} size="lg" className="px-6">
                  {buscandoHistorial ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Buscar
                    </>
                  )}
                </Button>
              </div>

              {errorHistorial && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorHistorial}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Información del Paciente */}
          {pacienteHistorial && (
            <Card className="border-2 border-primary/20">
              <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                      <User className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">
                        {pacienteHistorial.nombre} {pacienteHistorial.apellido_paterno}{" "}
                        {pacienteHistorial.apellido_materno}
                      </CardTitle>
                      <CardDescription className="text-base">
                        DNI: {pacienteHistorial.dni} | {pacienteHistorial.edad} años |{" "}
                        {pacienteHistorial.sexo === "M" ? "Masculino" : "Femenino"}
                      </CardDescription>
                    </div>
                  </div>
                  <Button variant="outline" onClick={imprimirHistorial}>
                    <Printer className="w-4 h-4 mr-2" />
                    Imprimir
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Dirección</p>
                    <p className="font-medium">{pacienteHistorial.direccion || "No registrada"}</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Teléfono</p>
                    <p className="font-medium">{pacienteHistorial.telefono || "No registrado"}</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Registrado desde</p>
                    <p className="font-medium">{formatearFechaCorta(pacienteHistorial.fecha_registro)}</p>
                  </div>
                </div>

                {/* Alergias */}
                {alergias.length > 0 && (
                  <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="font-semibold text-red-800 dark:text-red-200 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Alergias Registradas
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {alergias.map((alergia, index) => (
                        <Badge key={index} variant={getGravedadColor(alergia.gravedad) as any}>
                          {alergia.tipo_alergia} ({alergia.gravedad})
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Estadísticas */}
                {estadisticas && (
                  <div className="mt-4 grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-primary/5 rounded-lg">
                      <p className="text-3xl font-bold text-primary">{estadisticas.total_consultas}</p>
                      <p className="text-sm text-muted-foreground">Consultas totales</p>
                    </div>
                    <div className="text-center p-4 bg-primary/5 rounded-lg">
                      <p className="text-sm font-medium">{formatearFechaCorta(estadisticas.primera_consulta || "")}</p>
                      <p className="text-sm text-muted-foreground">Primera consulta</p>
                    </div>
                    <div className="text-center p-4 bg-primary/5 rounded-lg">
                      <p className="text-sm font-medium">{formatearFechaCorta(estadisticas.ultima_consulta || "")}</p>
                      <p className="text-sm text-muted-foreground">Última consulta</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Lista de Diagnósticos */}
          {historialClinico.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Lista de consultas */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Consultas ({historialClinico.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-2 p-4">
                      {historialClinico.map((diag) => (
                        <button
                          key={diag.id_diagnostico}
                          onClick={() => setDiagnosticoSeleccionado(diag)}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:bg-muted/50 ${
                            diagnosticoSeleccionado?.id_diagnostico === diag.id_diagnostico
                              ? "border-primary bg-primary/5"
                              : "border-transparent bg-muted/30"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge className={getPrioridadColor(diag.triaje_prioridad)}>
                              {diag.triaje_prioridad || "Normal"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatearFechaCorta(diag.fecha_diagnostico)}
                            </span>
                          </div>
                          <p className="font-semibold text-sm line-clamp-2">{diag.diagnostico_final}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Dr. {diag.medico_nombre} {diag.medico_apellido}
                          </p>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Detalle de consulta seleccionada */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Stethoscope className="w-5 h-5" />
                    Detalle de Consulta
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {diagnosticoSeleccionado ? (
                    <ScrollArea className="h-[500px] pr-4">
                      <div className="space-y-6">
                        {/* Información general */}
                        <div className="p-4 bg-muted/30 rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <p className="font-semibold text-lg">{diagnosticoSeleccionado.diagnostico_final}</p>
                            <Badge className={getPrioridadColor(diagnosticoSeleccionado.triaje_prioridad)}>
                              Prioridad: {diagnosticoSeleccionado.triaje_prioridad || "Normal"}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Fecha</p>
                              <p className="font-medium">{formatearFecha(diagnosticoSeleccionado.fecha_diagnostico)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Médico</p>
                              <p className="font-medium">
                                Dr. {diagnosticoSeleccionado.medico_nombre} {diagnosticoSeleccionado.medico_apellido}
                                {diagnosticoSeleccionado.medico_especialidad && (
                                  <span className="text-muted-foreground">
                                    {" "}
                                    - {diagnosticoSeleccionado.medico_especialidad}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Signos vitales del triaje */}
                        {(diagnosticoSeleccionado.presion_arterial || diagnosticoSeleccionado.temperatura) && (
                          <div>
                            <h4 className="font-semibold mb-3 flex items-center gap-2">
                              <Activity className="w-4 h-4" />
                              Signos Vitales (Triaje)
                            </h4>
                            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                              <div className="text-center p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground">Presión</p>
                                <p className="font-bold">{diagnosticoSeleccionado.presion_arterial || "N/A"}</p>
                              </div>
                              <div className="text-center p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground">Temperatura</p>
                                <p className="font-bold">
                                  {diagnosticoSeleccionado.temperatura
                                    ? `${diagnosticoSeleccionado.temperatura}°C`
                                    : "N/A"}
                                </p>
                              </div>
                              <div className="text-center p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground">FC</p>
                                <p className="font-bold">{diagnosticoSeleccionado.frecuencia_cardiaca || "N/A"}</p>
                              </div>
                              <div className="text-center p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground">FR</p>
                                <p className="font-bold">{diagnosticoSeleccionado.frecuencia_respiratoria || "N/A"}</p>
                              </div>
                              <div className="text-center p-3 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground">SpO2</p>
                                <p className="font-bold">
                                  {diagnosticoSeleccionado.saturacion_oxigeno
                                    ? `${diagnosticoSeleccionado.saturacion_oxigeno}%`
                                    : "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Síntomas */}
                        {diagnosticoSeleccionado.sintomas && (
                          <div>
                            <h4 className="font-semibold mb-2">Síntomas</h4>
                            <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                              {diagnosticoSeleccionado.sintomas}
                            </p>
                          </div>
                        )}

                        {/* Tipo de examen */}
                        {diagnosticoSeleccionado.tipo_examen && (
                          <div>
                            <h4 className="font-semibold mb-2">Exámenes Realizados</h4>
                            <Badge variant="secondary">{diagnosticoSeleccionado.tipo_examen}</Badge>
                          </div>
                        )}

                        {/* Descripción */}
                        {diagnosticoSeleccionado.descripcion && (
                          <div>
                            <h4 className="font-semibold mb-2">Descripción</h4>
                            <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                              {diagnosticoSeleccionado.descripcion}
                            </p>
                          </div>
                        )}

                        {/* Diagnóstico preliminar */}
                        {diagnosticoSeleccionado.diagnostico && (
                          <div>
                            <h4 className="font-semibold mb-2">Diagnóstico Preliminar</h4>
                            <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                              {diagnosticoSeleccionado.diagnostico}
                            </p>
                          </div>
                        )}

                        {/* Tratamiento */}
                        {diagnosticoSeleccionado.tratamiento && (
                          <div>
                            <h4 className="font-semibold mb-2">Tratamiento</h4>
                            <p className="text-muted-foreground bg-green-50 dark:bg-green-950/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
                              {diagnosticoSeleccionado.tratamiento}
                            </p>
                          </div>
                        )}

                        {/* Comentarios */}
                        {diagnosticoSeleccionado.comentarios && (
                          <div>
                            <h4 className="font-semibold mb-2">Comentarios Adicionales</h4>
                            <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                              {diagnosticoSeleccionado.comentarios}
                            </p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="h-[500px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
                        <p>Seleccione una consulta para ver los detalles</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Mensaje cuando no hay historial */}
          {pacienteHistorial && historialClinico.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-20" />
                <p className="text-lg font-medium text-muted-foreground">
                  Este paciente no tiene consultas registradas
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Los diagnósticos aparecerán aquí una vez que se registren
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tab de Reportes existentes */}
        <TabsContent value="reportes" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Buscar Reportes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="Buscar por paciente o ID..." />
                <Input placeholder="Rango de fechas..." type="date" />
                <select className="px-3 py-2 border rounded-lg bg-background">
                  <option>Todos los estados</option>
                  <option>Completado</option>
                  <option>Pendiente Firma</option>
                  <option>Enviado</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Seguridad y Privacidad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">Encriptación de datos</p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Todos los reportes están encriptados con AES-256 y cumplen con estándares HIPAA
                </p>
              </div>
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
                <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-1">
                  Consentimiento del paciente
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Requiere aceptación explícita antes de compartir datos médicos
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
