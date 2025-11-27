"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Upload,
  FileImage,
  Brain,
  Stethoscope,
  Pill,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Eye,
} from "lucide-react"

// Tipos de examen disponibles según la tabla
const TIPOS_EXAMEN = [
  { value: "Hemograma", label: "Hemograma" },
  { value: "Prueba de Glucosa", label: "Prueba de Glucosa" },
  { value: "Audiometría", label: "Audiometría" },
  { value: "Endoscopia Nasal", label: "Endoscopia Nasal" },
  { value: "Cultivos Bacterianos", label: "Cultivos Bacterianos" },
  { value: "Radiografía", label: "Radiografía" },
  { value: "Ultrasonido", label: "Ultrasonido" },
  { value: "Otro", label: "Otro" },
]

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  preview?: string
  file: File
}

interface DiagnosticoFormData {
  descripcion: string
  diagnostico: string
  tipo_examen: string
  sintomas: string
  tratamiento: string
  resultado_ml: string
  diagnostico_final: string
  comentarios: string
  id_medico: number
  id_triage: number
}

interface CompleteDiagnosisFormProps {
  pacienteId: number
  triageId: number
  medicoId: number
  pacienteNombre?: string
  onSuccess?: (diagnostico: any) => void
  onCancel?: () => void
}

export function CompleteDiagnosisForm({
  pacienteId,
  triageId,
  medicoId,
  pacienteNombre = "Paciente",
  onSuccess,
  onCancel,
}: CompleteDiagnosisFormProps) {
  const [activeTab, setActiveTab] = useState("datos")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAnalyzingML, setIsAnalyzingML] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  // Archivos subidos
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)

  // Datos del formulario
  const [formData, setFormData] = useState<DiagnosticoFormData>({
    descripcion: "",
    diagnostico: "",
    tipo_examen: "",
    sintomas: "",
    tratamiento: "",
    resultado_ml: "",
    diagnostico_final: "",
    comentarios: "",
    id_medico: medicoId,
    id_triage: triageId,
  })

  // Manejar cambios en el formulario
  const handleChange = (field: keyof DiagnosticoFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  // Manejar archivos
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return

    const newFiles: UploadedFile[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      file,
    }))

    setUploadedFiles((prev) => [...prev, ...newFiles])
  }, [])

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles((prev) => {
      const file = prev.find((f) => f.id === fileId)
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      return prev.filter((f) => f.id !== fileId)
    })
  }

  // Drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      handleFileSelect(e.dataTransfer.files)
    },
    [handleFileSelect],
  )

  // Simular análisis ML
  const handleAnalyzeML = async () => {
    if (!formData.sintomas.trim()) {
      setError("Ingrese los síntomas antes de realizar el análisis ML")
      return
    }

    setIsAnalyzingML(true)
    setError("")

    try {
      // Simular llamada a API de ML
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Resultado simulado del ML
      const mlResult = {
        diagnosticoSugerido: "Otitis Media Aguda",
        confianza: 87,
        factoresDetectados: ["Dolor de oído intenso", "Fiebre moderada", "Inflamación timpánica"],
        recomendaciones: ["Antibióticos orales por 7-10 días", "Analgésicos para el dolor", "Control en 48-72 horas"],
      }

      const resultadoTexto = `
Diagnóstico Sugerido: ${mlResult.diagnosticoSugerido}
Confianza: ${mlResult.confianza}%

Factores Detectados:
${mlResult.factoresDetectados.map((f) => `• ${f}`).join("\n")}

Recomendaciones:
${mlResult.recomendaciones.map((r) => `• ${r}`).join("\n")}
      `.trim()

      setFormData((prev) => ({
        ...prev,
        resultado_ml: resultadoTexto,
        diagnostico: prev.diagnostico || mlResult.diagnosticoSugerido,
      }))
    } catch (err) {
      setError("Error al realizar el análisis ML")
    } finally {
      setIsAnalyzingML(false)
    }
  }

  // Subir archivos y obtener URLs
  const uploadFiles = async (): Promise<string> => {
    if (uploadedFiles.length === 0) return ""

    // En producción, aquí se subirían los archivos a un servicio de almacenamiento
    // Por ahora, retornamos los nombres de archivo como placeholder
    const fileNames = uploadedFiles.map((f) => f.name)
    return fileNames.join(";")
  }

  // Enviar formulario
  const handleSubmit = async () => {
    // Validaciones
    if (!formData.tipo_examen) {
      setError("Seleccione el tipo de examen")
      return
    }
    if (!formData.sintomas.trim()) {
      setError("Ingrese los síntomas del paciente")
      return
    }
    if (!formData.diagnostico_final.trim()) {
      setError("Ingrese el diagnóstico final")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      // Subir archivos primero
      const archivosUrls = await uploadFiles()

      // Enviar datos a la API
      const response = await fetch("/api/diagnosis/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          archivo_imagenes: archivosUrls,
          id_paciente: pacienteId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al guardar el diagnóstico")
      }

      setSuccess(true)
      onSuccess?.(data.diagnostico)
    } catch (err: any) {
      setError(err.message || "Error al guardar el diagnóstico")
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  if (success) {
    return (
      <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-600 mb-4" />
            <h3 className="text-xl font-bold text-green-700 dark:text-green-400 mb-2">
              Diagnóstico Guardado Exitosamente
            </h3>
            <p className="text-green-600 dark:text-green-500 mb-6">El diagnóstico ha sido registrado en el sistema.</p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSuccess(false)
                  setFormData({
                    descripcion: "",
                    diagnostico: "",
                    tipo_examen: "",
                    sintomas: "",
                    tratamiento: "",
                    resultado_ml: "",
                    diagnostico_final: "",
                    comentarios: "",
                    id_medico: medicoId,
                    id_triage: triageId,
                  })
                  setUploadedFiles([])
                }}
              >
                Nuevo Diagnóstico
              </Button>
              {onCancel && <Button onClick={onCancel}>Volver</Button>}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-blue-600" />
                Registro de Diagnóstico Médico
              </CardTitle>
              <CardDescription>
                Paciente: <span className="font-medium text-foreground">{pacienteNombre}</span> | Triaje ID:{" "}
                <span className="font-medium text-foreground">#{triageId}</span>
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              Médico ID: {medicoId}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Tabs de navegación */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="datos" className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            <span className="hidden sm:inline">Datos</span>
          </TabsTrigger>
          <TabsTrigger value="archivos" className="flex items-center gap-2">
            <FileImage className="w-4 h-4" />
            <span className="hidden sm:inline">Archivos</span>
            {uploadedFiles.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center">
                {uploadedFiles.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="ml" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            <span className="hidden sm:inline">Análisis ML</span>
          </TabsTrigger>
          <TabsTrigger value="final" className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="hidden sm:inline">Final</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab: Datos Básicos */}
        <TabsContent value="datos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información del Diagnóstico</CardTitle>
              <CardDescription>Complete los datos básicos del diagnóstico médico</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Tipo de Examen */}
              <div className="space-y-2">
                <Label htmlFor="tipo_examen" className="text-sm font-medium">
                  Tipo de Examen <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.tipo_examen} onValueChange={(value) => handleChange("tipo_examen", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el tipo de examen" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIPOS_EXAMEN.map((tipo) => (
                      <SelectItem key={tipo.value} value={tipo.value}>
                        {tipo.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Síntomas */}
              <div className="space-y-2">
                <Label htmlFor="sintomas" className="text-sm font-medium">
                  Síntomas Reportados <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="sintomas"
                  placeholder="Describa los síntomas reportados por el paciente..."
                  value={formData.sintomas}
                  onChange={(e) => handleChange("sintomas", e.target.value)}
                  className="min-h-32 resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Incluya duración, intensidad y características de cada síntoma
                </p>
              </div>

              {/* Diagnóstico Textual */}
              <div className="space-y-2">
                <Label htmlFor="diagnostico" className="text-sm font-medium">
                  Diagnóstico Presuntivo
                </Label>
                <Input
                  id="diagnostico"
                  placeholder="Ej: Otitis Media Aguda, Sinusitis Crónica..."
                  value={formData.diagnostico}
                  onChange={(e) => handleChange("diagnostico", e.target.value)}
                />
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <Label htmlFor="descripcion" className="text-sm font-medium">
                  Descripción Detallada
                </Label>
                <Textarea
                  id="descripcion"
                  placeholder="Descripción detallada de los hallazgos clínicos..."
                  value={formData.descripcion}
                  onChange={(e) => handleChange("descripcion", e.target.value)}
                  className="min-h-24 resize-none"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Archivos */}
        <TabsContent value="archivos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileImage className="w-5 h-5" />
                Archivos e Imágenes de Exámenes
              </CardTitle>
              <CardDescription>
                Suba imágenes de radiografías, endoscopias, audiometrías u otros estudios
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Zona de Drag & Drop */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer
                  ${
                    isDragging
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                      : "border-border hover:border-blue-400 hover:bg-muted/50"
                  }
                `}
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <Upload
                  className={`w-10 h-10 mx-auto mb-3 ${isDragging ? "text-blue-500" : "text-muted-foreground"}`}
                />
                <p className="font-medium text-foreground mb-1">
                  {isDragging ? "Suelte los archivos aquí" : "Arrastra archivos aquí o haz clic"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Formatos: JPG, PNG, DICOM, PDF - Máximo 10MB por archivo
                </p>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept="image/*,.pdf,.dcm"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
              </div>

              {/* Lista de archivos */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Archivos subidos ({uploadedFiles.length})</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {uploadedFiles.map((file) => (
                      <div key={file.id} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                        {file.preview ? (
                          <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0">
                            <img
                              src={file.preview || "/placeholder.svg"}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center flex-shrink-0">
                            <FileImage className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                        </div>
                        <div className="flex gap-1">
                          {file.preview && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => window.open(file.preview, "_blank")}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleRemoveFile(file.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Análisis ML */}
        <TabsContent value="ml" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Análisis Predictivo con Machine Learning
              </CardTitle>
              <CardDescription>
                Utilice el sistema de IA para obtener sugerencias de diagnóstico basadas en los síntomas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Botón de análisis */}
              <Button
                onClick={handleAnalyzeML}
                disabled={isAnalyzingML || !formData.sintomas.trim()}
                className="w-full gap-2 bg-transparent"
                variant="outline"
              >
                {isAnalyzingML ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analizando síntomas...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4" />
                    Ejecutar Análisis ML
                  </>
                )}
              </Button>

              {isAnalyzingML && (
                <div className="space-y-2">
                  <Progress value={66} className="h-2" />
                  <p className="text-sm text-center text-muted-foreground">
                    Procesando datos con modelo de Machine Learning...
                  </p>
                </div>
              )}

              {/* Resultado ML */}
              <div className="space-y-2">
                <Label htmlFor="resultado_ml" className="text-sm font-medium">
                  Resultado del Análisis ML
                </Label>
                <Textarea
                  id="resultado_ml"
                  placeholder="El resultado del análisis predictivo aparecerá aquí..."
                  value={formData.resultado_ml}
                  onChange={(e) => handleChange("resultado_ml", e.target.value)}
                  className="min-h-48 resize-none font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Puede editar o complementar el resultado del análisis ML
                </p>
              </div>

              {/* Aviso */}
              <Alert className="border-purple-200 bg-purple-50 dark:bg-purple-950 dark:border-purple-800">
                <Brain className="h-4 w-4 text-purple-600" />
                <AlertDescription className="text-purple-700 dark:text-purple-300">
                  El análisis ML es una herramienta de apoyo. El diagnóstico final siempre debe ser validado por el
                  médico especialista.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Diagnóstico Final */}
        <TabsContent value="final" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Pill className="w-5 h-5 text-green-600" />
                Tratamiento y Diagnóstico Final
              </CardTitle>
              <CardDescription>Complete el tratamiento recomendado y el diagnóstico final del paciente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Tratamiento */}
              <div className="space-y-2">
                <Label htmlFor="tratamiento" className="text-sm font-medium">
                  Tratamiento Recomendado
                </Label>
                <Textarea
                  id="tratamiento"
                  placeholder="Describa el tratamiento recomendado, medicamentos, dosis, duración..."
                  value={formData.tratamiento}
                  onChange={(e) => handleChange("tratamiento", e.target.value)}
                  className="min-h-32 resize-none"
                />
              </div>

              {/* Diagnóstico Final */}
              <div className="space-y-2">
                <Label htmlFor="diagnostico_final" className="text-sm font-medium">
                  Diagnóstico Final <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="diagnostico_final"
                  placeholder="Ingrese el diagnóstico final basado en toda la información recopilada..."
                  value={formData.diagnostico_final}
                  onChange={(e) => handleChange("diagnostico_final", e.target.value)}
                  className="min-h-24 resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Este es el diagnóstico definitivo que integrará la información clínica y el análisis ML
                </p>
              </div>

              {/* Comentarios */}
              <div className="space-y-2">
                <Label htmlFor="comentarios" className="text-sm font-medium flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Comentarios Adicionales del Médico
                </Label>
                <Textarea
                  id="comentarios"
                  placeholder="Observaciones adicionales, indicaciones especiales, seguimiento..."
                  value={formData.comentarios}
                  onChange={(e) => handleChange("comentarios", e.target.value)}
                  className="min-h-24 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Resumen */}
          <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resumen del Diagnóstico</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Tipo de Examen</p>
                  <p className="font-medium">{formData.tipo_examen || "No seleccionado"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Archivos</p>
                  <p className="font-medium">{uploadedFiles.length} archivo(s)</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Análisis ML</p>
                  <p className="font-medium">{formData.resultado_ml ? "Completado" : "Pendiente"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Diagnóstico Final</p>
                  <p className="font-medium">{formData.diagnostico_final ? "Completado" : "Pendiente"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Botones de acción */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
        <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Guardar Diagnóstico
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
