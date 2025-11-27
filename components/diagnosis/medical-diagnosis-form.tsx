"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Search,
  User,
  FileImage,
  Stethoscope,
  Brain,
  ClipboardList,
  Save,
  Loader2,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Activity,
  Pill,
  MessageSquare,
} from "lucide-react"

// Tipos de examen según la tabla de la base de datos
const TIPOS_EXAMEN = [
  "Hemograma",
  "Prueba de Glucosa",
  "Audiometría",
  "Endoscopia Nasal",
  "Cultivos Bacterianos",
  "Radiografía",
  "Ultrasonido",
  "Otro",
] as const

type TipoExamen = (typeof TIPOS_EXAMEN)[number]

interface Paciente {
  id_paciente: number
  dni: string
  nombre: string
  apellido_paterno: string
  apellido_materno?: string
  edad?: number
  sexo?: string
  telefono?: string
}

interface Triage {
  id_triage: number
  id_paciente: number
  presion_arterial?: string
  temperatura?: number
  frecuencia_cardiaca?: number
  frecuencia_respiratoria?: number
  saturacion_oxigeno?: number
  peso?: number
  altura?: number
  observaciones?: string
  prioridad?: string
  fecha_triage: string
}

interface Medico {
  id_medico: number
  nombre: string
  apellido_paterno: string
  especialidad?: string
}

interface ArchivoImagen {
  id: string
  nombre: string
  tipo: string
  tamaño: number
  preview?: string
  file: File
}

interface DiagnosticoFormData {
  descripcion: string
  diagnostico: string
  tipo_examen: TipoExamen | ""
  sintomas: string
  tratamiento: string
  resultado_ml: string
  diagnostico_final: string
  comentarios: string
  id_medico: number | null
  id_triage: number | null
}

export function MedicalDiagnosisForm() {
  // Estados para búsqueda de paciente
  const [dniSearch, setDniSearch] = useState("")
  const [searching, setSearching] = useState(false)
  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [triage, setTriage] = useState<Triage | null>(null)
  const [searchError, setSearchError] = useState("")

  // Estados para médicos
  const [medicos, setMedicos] = useState<Medico[]>([])
  const [loadingMedicos, setLoadingMedicos] = useState(true)

  // Estados del formulario
  const [formData, setFormData] = useState<DiagnosticoFormData>({
    descripcion: "",
    diagnostico: "",
    tipo_examen: "",
    sintomas: "",
    tratamiento: "",
    resultado_ml: "",
    diagnostico_final: "",
    comentarios: "",
    id_medico: null,
    id_triage: null,
  })

  // Estados para archivos
  const [archivos, setArchivos] = useState<ArchivoImagen[]>([])
  const [dragActive, setDragActive] = useState(false)

  // Estados de UI
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [analyzingML, setAnalyzingML] = useState(false)

  useEffect(() => {
    async function fetchMedicos() {
      try {
        // Intentar primero /api/medicos, luego /api/medicos/list
        let res = await fetch("/api/medicos")
        if (!res.ok) {
          res = await fetch("/api/medicos/list")
        }
        if (res.ok) {
          const data = await res.json()
          setMedicos(data.medicos || [])
        }
      } catch (error) {
        console.error("Error cargando médicos:", error)
      } finally {
        setLoadingMedicos(false)
      }
    }
    fetchMedicos()
  }, [])

  // Buscar paciente por DNI
  const buscarPaciente = async () => {
    if (!dniSearch.trim()) {
      setSearchError("Ingrese un DNI para buscar")
      return
    }

    setSearching(true)
    setSearchError("")
    setPaciente(null)
    setTriage(null)

    try {
      // Buscar paciente
      const resPaciente = await fetch(`/api/pacientes/dni/${dniSearch}`)
      if (!resPaciente.ok) {
        setSearchError("Paciente no encontrado")
        setSearching(false)
        return
      }

      const dataPaciente = await resPaciente.json()
      setPaciente(dataPaciente.paciente)

      // Buscar último triaje del paciente
      const resTriage = await fetch(`/api/triage/${dataPaciente.paciente.id_paciente}/latest`)
      if (resTriage.ok) {
        const dataTriage = await resTriage.json()
        if (dataTriage.triage) {
          setTriage(dataTriage.triage)
          setFormData((prev) => ({
            ...prev,
            id_triage: dataTriage.triage.id_triage,
          }))
        } else {
          setSearchError("Paciente encontrado pero no tiene triaje registrado. Registre un triaje primero.")
        }
      } else {
        setSearchError("Paciente encontrado pero no tiene triaje registrado. Registre un triaje primero.")
      }
    } catch (error) {
      console.error("Error buscando paciente:", error)
      setSearchError("Error al buscar paciente")
    } finally {
      setSearching(false)
    }
  }

  // Manejar cambios en el formulario
  const handleInputChange = (field: keyof DiagnosticoFormData, value: string | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setSaveError("")
    setSaveSuccess(false)
  }

  // Manejar archivos
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }, [])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files))
    }
  }

  const handleFiles = (files: File[]) => {
    const validTypes = ["image/jpeg", "image/png", "image/tiff", "application/pdf"]
    const maxSize = 50 * 1024 * 1024 // 50MB

    const nuevosArchivos: ArchivoImagen[] = []

    files.forEach((file) => {
      if (!validTypes.includes(file.type)) {
        setSaveError(`Archivo ${file.name} no es un tipo válido (JPEG, PNG, TIFF, PDF)`)
        return
      }
      if (file.size > maxSize) {
        setSaveError(`Archivo ${file.name} excede el tamaño máximo de 50MB`)
        return
      }

      const archivo: ArchivoImagen = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        nombre: file.name,
        tipo: file.type,
        tamaño: file.size,
        file: file,
      }

      // Crear preview para imágenes
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setArchivos((prev) => prev.map((a) => (a.id === archivo.id ? { ...a, preview: reader.result as string } : a)))
        }
        reader.readAsDataURL(file)
      }

      nuevosArchivos.push(archivo)
    })

    setArchivos((prev) => [...prev, ...nuevosArchivos])
    setSaveError("")
  }

  const eliminarArchivo = (id: string) => {
    setArchivos((prev) => prev.filter((a) => a.id !== id))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  // Ejecutar análisis ML
  const ejecutarAnalisisML = async () => {
    if (!formData.sintomas) {
      setSaveError("Ingrese los síntomas antes de ejecutar el análisis")
      return
    }

    setAnalyzingML(true)
    try {
      const res = await fetch("/api/diagnosis/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sintomas: formData.sintomas,
          tipo_examen: formData.tipo_examen,
          signos_vitales: triage
            ? {
                presion_arterial: triage.presion_arterial,
                temperatura: triage.temperatura,
                frecuencia_cardiaca: triage.frecuencia_cardiaca,
                saturacion_oxigeno: triage.saturacion_oxigeno,
              }
            : null,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const resultadoML = JSON.stringify(
          {
            prediccion: data.prediccion || data.diagnostico_sugerido,
            confianza: data.confianza || data.probabilidad,
            recomendaciones: data.recomendaciones || [],
          },
          null,
          2,
        )

        handleInputChange("resultado_ml", resultadoML)
      } else {
        setSaveError("Error al ejecutar análisis ML")
      }
    } catch (error) {
      console.error("Error en análisis ML:", error)
      setSaveError("Error de conexión con el servicio de ML")
    } finally {
      setAnalyzingML(false)
    }
  }

  // Guardar diagnóstico
  const guardarDiagnostico = async () => {
    // Validaciones
    if (!formData.tipo_examen) {
      setSaveError("Seleccione un tipo de examen")
      return
    }
    if (!formData.sintomas.trim()) {
      setSaveError("Ingrese los síntomas del paciente")
      return
    }
    if (!formData.diagnostico_final.trim()) {
      setSaveError("Ingrese el diagnóstico final")
      return
    }
    if (!formData.id_medico) {
      setSaveError("Seleccione el médico responsable")
      return
    }
    if (!triage?.id_triage) {
      setSaveError("El paciente debe tener un triaje registrado")
      return
    }

    setSaving(true)
    setSaveError("")

    try {
      // Preparar nombres de archivos para guardar
      const archivosNombres = archivos.map((a) => a.nombre).join(", ")

      const diagnosticoData = {
        descripcion: formData.descripcion || null,
        diagnostico: formData.diagnostico || null,
        tipo_examen: formData.tipo_examen,
        archivo_imagenes: archivosNombres || null,
        sintomas: formData.sintomas,
        tratamiento: formData.tratamiento || null,
        resultado_ml: formData.resultado_ml || null,
        diagnostico_final: formData.diagnostico_final,
        comentarios: formData.comentarios || null,
        id_medico: formData.id_medico,
        id_triage: triage.id_triage,
      }

      const res = await fetch("/api/diagnosis/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(diagnosticoData),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Error al guardar diagnóstico")
      }

      const data = await res.json()
      setSaveSuccess(true)

      // Limpiar formulario después de guardar
      setTimeout(() => {
        resetForm()
      }, 2000)
    } catch (error: any) {
      console.error("Error guardando diagnóstico:", error)
      setSaveError(error.message || "Error al guardar diagnóstico")
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setFormData({
      descripcion: "",
      diagnostico: "",
      tipo_examen: "",
      sintomas: "",
      tratamiento: "",
      resultado_ml: "",
      diagnostico_final: "",
      comentarios: "",
      id_medico: null,
      id_triage: null,
    })
    setArchivos([])
    setPaciente(null)
    setTriage(null)
    setDniSearch("")
    setSaveSuccess(false)
    setSaveError("")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-primary" />
            Diagnóstico Médico
          </h1>
          <p className="text-muted-foreground mt-1">
            Registre diagnósticos médicos completos con exámenes, síntomas y tratamiento
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda - Búsqueda y datos del paciente */}
        <div className="space-y-6">
          {/* Búsqueda de paciente */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="h-5 w-5" />
                Buscar Paciente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ingrese DNI del paciente"
                  value={dniSearch}
                  onChange={(e) => setDniSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && buscarPaciente()}
                />
                <Button onClick={buscarPaciente} disabled={searching}>
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
              </div>

              {searchError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{searchError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Datos del paciente */}
          {paciente && (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Datos del Paciente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">DNI:</span>
                    <p className="font-medium">{paciente.dni}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Edad:</span>
                    <p className="font-medium">{paciente.edad || "N/A"} años</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Nombre completo:</span>
                    <p className="font-medium">
                      {paciente.nombre} {paciente.apellido_paterno} {paciente.apellido_materno}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Sexo:</span>
                    <p className="font-medium">{paciente.sexo === "M" ? "Masculino" : "Femenino"}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Teléfono:</span>
                    <p className="font-medium">{paciente.telefono || "N/A"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Datos del triaje */}
          {triage && (
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Signos Vitales (Triaje)
                </CardTitle>
                <CardDescription>
                  Registrado: {new Date(triage.fecha_triage).toLocaleDateString("es-PE")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="text-muted-foreground text-xs">Presión Arterial</span>
                    <p className="font-semibold text-lg">{triage.presion_arterial || "N/A"}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="text-muted-foreground text-xs">Temperatura</span>
                    <p className="font-semibold text-lg">{triage.temperatura ? `${triage.temperatura}°C` : "N/A"}</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="text-muted-foreground text-xs">Frec. Cardíaca</span>
                    <p className="font-semibold text-lg">
                      {triage.frecuencia_cardiaca ? `${triage.frecuencia_cardiaca} bpm` : "N/A"}
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="text-muted-foreground text-xs">Saturación O₂</span>
                    <p className="font-semibold text-lg">
                      {triage.saturacion_oxigeno ? `${triage.saturacion_oxigeno}%` : "N/A"}
                    </p>
                  </div>
                </div>
                {triage.prioridad && (
                  <div className="mt-3">
                    <Badge
                      variant={
                        triage.prioridad === "urgente"
                          ? "destructive"
                          : triage.prioridad === "moderado"
                            ? "default"
                            : "secondary"
                      }
                    >
                      Prioridad: {triage.prioridad}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Selección de médico */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Médico Responsable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={formData.id_medico?.toString() || ""}
                onValueChange={(v) => handleInputChange("id_medico", Number.parseInt(v))}
                disabled={loadingMedicos}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loadingMedicos ? "Cargando..." : "Seleccione médico"} />
                </SelectTrigger>
                <SelectContent>
                  {medicos.map((medico) => (
                    <SelectItem key={medico.id_medico} value={medico.id_medico.toString()}>
                      Dr. {medico.nombre} {medico.apellido_paterno} - {medico.especialidad || "General"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Columna central - Formulario principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tipo de examen y descripción */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Información del Diagnóstico
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tipo_examen">Tipo de Examen *</Label>
                  <Select
                    value={formData.tipo_examen}
                    onValueChange={(v) => handleInputChange("tipo_examen", v as TipoExamen)}
                  >
                    <SelectTrigger id="tipo_examen">
                      <SelectValue placeholder="Seleccione tipo de examen" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_EXAMEN.map((tipo) => (
                        <SelectItem key={tipo} value={tipo}>
                          {tipo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diagnostico">Diagnóstico Presuntivo</Label>
                  <Input
                    id="diagnostico"
                    placeholder="Diagnóstico inicial"
                    value={formData.diagnostico}
                    onChange={(e) => handleInputChange("diagnostico", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción del Diagnóstico</Label>
                <Textarea
                  id="descripcion"
                  placeholder="Descripción detallada del diagnóstico..."
                  value={formData.descripcion}
                  onChange={(e) => handleInputChange("descripcion", e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Síntomas */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Síntomas del Paciente *
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describa los síntomas reportados por el paciente..."
                value={formData.sintomas}
                onChange={(e) => handleInputChange("sintomas", e.target.value)}
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Archivos de imágenes */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileImage className="h-5 w-5" />
                Archivos de Exámenes
              </CardTitle>
              <CardDescription>
                Suba imágenes o documentos de exámenes (JPEG, PNG, TIFF, PDF - máx. 50MB)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Zona de drag & drop */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground mb-2">
                  Arrastre archivos aquí o haga clic para seleccionar
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/tiff,application/pdf"
                  onChange={handleFileInput}
                  className="hidden"
                  id="file-upload"
                />
                <Button variant="outline" size="sm" asChild>
                  <label htmlFor="file-upload" className="cursor-pointer">
                    Seleccionar Archivos
                  </label>
                </Button>
              </div>

              {/* Lista de archivos */}
              {archivos.length > 0 && (
                <ScrollArea className="h-48">
                  <div className="space-y-2">
                    {archivos.map((archivo) => (
                      <div key={archivo.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                        {archivo.preview ? (
                          <img
                            src={archivo.preview || "/placeholder.svg"}
                            alt={archivo.nombre}
                            className="h-12 w-12 object-cover rounded"
                          />
                        ) : (
                          <div className="h-12 w-12 bg-primary/10 rounded flex items-center justify-center">
                            <FileText className="h-6 w-6 text-primary" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{archivo.nombre}</p>
                          <p className="text-xs text-muted-foreground">{formatFileSize(archivo.tamaño)}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => eliminarArchivo(archivo.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          {/* Análisis ML */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Análisis Predictivo (Machine Learning)
              </CardTitle>
              <CardDescription>Ejecute un análisis predictivo basado en los síntomas ingresados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                variant="outline"
                onClick={ejecutarAnalisisML}
                disabled={analyzingML || !formData.sintomas}
                className="w-full bg-transparent"
              >
                {analyzingML ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Brain className="h-4 w-4 mr-2" />
                    Ejecutar Análisis ML
                  </>
                )}
              </Button>

              <Textarea
                placeholder="Los resultados del análisis ML aparecerán aquí..."
                value={formData.resultado_ml}
                onChange={(e) => handleInputChange("resultado_ml", e.target.value)}
                rows={4}
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Tratamiento y diagnóstico final */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Pill className="h-5 w-5" />
                Tratamiento y Diagnóstico Final
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tratamiento">Tratamiento Recomendado</Label>
                <Textarea
                  id="tratamiento"
                  placeholder="Describa el tratamiento recomendado..."
                  value={formData.tratamiento}
                  onChange={(e) => handleInputChange("tratamiento", e.target.value)}
                  rows={3}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="diagnostico_final">Diagnóstico Final *</Label>
                <Textarea
                  id="diagnostico_final"
                  placeholder="Ingrese el diagnóstico final basado en toda la información..."
                  value={formData.diagnostico_final}
                  onChange={(e) => handleInputChange("diagnostico_final", e.target.value)}
                  rows={4}
                  className="border-primary/50"
                />
              </div>
            </CardContent>
          </Card>

          {/* Comentarios */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Comentarios Adicionales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Comentarios adicionales del médico..."
                value={formData.comentarios}
                onChange={(e) => handleInputChange("comentarios", e.target.value)}
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Mensajes de estado y botón guardar */}
          {saveError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{saveError}</AlertDescription>
            </Alert>
          )}

          {saveSuccess && (
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600">
                Diagnóstico guardado exitosamente en la base de datos
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-4">
            <Button onClick={guardarDiagnostico} disabled={saving || !paciente || !triage} className="flex-1" size="lg">
              {saving ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5 mr-2" />
                  Guardar Diagnóstico
                </>
              )}
            </Button>

            <Button variant="outline" onClick={resetForm} size="lg">
              Limpiar Formulario
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
