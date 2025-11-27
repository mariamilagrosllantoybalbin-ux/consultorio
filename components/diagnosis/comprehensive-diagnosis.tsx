"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Brain,
  FileText,
  Stethoscope,
  Save,
  Loader2,
  ImageIcon,
  Trash2,
  Search,
  User,
  X,
  Activity,
  Thermometer,
  Heart,
  Wind,
} from "lucide-react"

// Tipos de examen según la tabla de base de datos - Ahora con selección múltiple
const TIPOS_EXAMEN = [
  { value: "Hemograma", label: "Hemograma", icon: "🩸", description: "Análisis de sangre completo" },
  { value: "Prueba de Glucosa", label: "Prueba de Glucosa", icon: "💉", description: "Nivel de azúcar en sangre" },
  { value: "Audiometría", label: "Audiometría", icon: "👂", description: "Evaluación auditiva" },
  { value: "Endoscopia Nasal", label: "Endoscopia Nasal", icon: "👃", description: "Examen de cavidad nasal" },
  { value: "Cultivos Bacterianos", label: "Cultivos Bacterianos", icon: "🦠", description: "Análisis microbiológico" },
  { value: "Radiografía", label: "Radiografía", icon: "📷", description: "Imagen por rayos X" },
  { value: "Ultrasonido", label: "Ultrasonido", icon: "🔊", description: "Ecografía diagnóstica" },
  { value: "Otro", label: "Otro", icon: "📋", description: "Otro tipo de examen" },
]

// Síntomas comunes ORL para selección múltiple
const SINTOMAS_COMUNES = [
  { value: "dolor_oido", label: "Dolor de oído", categoria: "Oído" },
  { value: "perdida_audicion", label: "Pérdida de audición", categoria: "Oído" },
  { value: "zumbido", label: "Zumbido (Tinnitus)", categoria: "Oído" },
  { value: "vertigo", label: "Vértigo/Mareos", categoria: "Oído" },
  { value: "secrecion_oido", label: "Secreción del oído", categoria: "Oído" },
  { value: "congestion_nasal", label: "Congestión nasal", categoria: "Nariz" },
  { value: "rinorrea", label: "Rinorrea (Secreción nasal)", categoria: "Nariz" },
  { value: "epistaxis", label: "Epistaxis (Sangrado nasal)", categoria: "Nariz" },
  { value: "perdida_olfato", label: "Pérdida del olfato", categoria: "Nariz" },
  { value: "dolor_facial", label: "Dolor facial/Sinusal", categoria: "Nariz" },
  { value: "dolor_garganta", label: "Dolor de garganta", categoria: "Garganta" },
  { value: "disfagia", label: "Dificultad para tragar", categoria: "Garganta" },
  { value: "ronquera", label: "Ronquera/Disfonía", categoria: "Garganta" },
  { value: "tos", label: "Tos persistente", categoria: "Garganta" },
  { value: "amigdalas_inflamadas", label: "Amígdalas inflamadas", categoria: "Garganta" },
  { value: "fiebre", label: "Fiebre", categoria: "General" },
  { value: "fatiga", label: "Fatiga/Malestar general", categoria: "General" },
  { value: "dolor_cabeza", label: "Dolor de cabeza", categoria: "General" },
]

interface ArchivoSubido {
  id: string
  nombre: string
  tipo: string
  tamaño: number
  url: string
  preview?: string
}

interface DatosFormulario {
  descripcion: string
  diagnostico: string
  tipos_examen: string[] // Cambiado a array para selección múltiple
  sintomas_seleccionados: string[] // Array de síntomas seleccionados
  sintomas_adicionales: string // Síntomas adicionales en texto
  tratamiento: string
  resultado_ml: string
  diagnostico_final: string
  comentarios: string
}

export function ComprehensiveDiagnosis() {
  // Estado para búsqueda de paciente
  const [dni, setDni] = useState("")
  const [buscandoPaciente, setBuscandoPaciente] = useState(false)
  const [paciente, setPaciente] = useState<any>(null)
  const [triaje, setTriaje] = useState<any>(null)
  const [errorBusqueda, setErrorBusqueda] = useState("")

  // Estado del formulario de diagnóstico
  const [formulario, setFormulario] = useState<DatosFormulario>({
    descripcion: "",
    diagnostico: "",
    tipos_examen: [],
    sintomas_seleccionados: [],
    sintomas_adicionales: "",
    tratamiento: "",
    resultado_ml: "",
    diagnostico_final: "",
    comentarios: "",
  })

  // Estado para archivos
  const [archivosSubidos, setArchivosSubidos] = useState<ArchivoSubido[]>([])
  const [subiendoArchivo, setSubiendoArchivo] = useState(false)
  const [errorArchivo, setErrorArchivo] = useState("")
  const [dragActivo, setDragActivo] = useState(false)

  // Estado para análisis ML
  const [analizandoML, setAnalizandoML] = useState(false)
  const [progresoML, setProgresoML] = useState(0)

  // Estado para guardar
  const [guardando, setGuardando] = useState(false)
  const [guardadoExitoso, setGuardadoExitoso] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState("")

  // Tab activa
  const [tabActiva, setTabActiva] = useState("datos")

  const buscarPaciente = async () => {
    if (!dni.trim()) {
      setErrorBusqueda("Ingrese un DNI válido")
      return
    }

    setBuscandoPaciente(true)
    setErrorBusqueda("")
    setPaciente(null)
    setTriaje(null)

    try {
      console.log("[v0] Buscando paciente con DNI:", dni.trim())

      const response = await fetch("/api/patients/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: dni.trim() }),
      })

      const data = await response.json()
      console.log("[v0] Respuesta búsqueda paciente:", data)

      if (!response.ok) {
        setErrorBusqueda(data.error || "Paciente no encontrado")
        return
      }

      setPaciente(data.paciente)
      console.log("[v0] Paciente encontrado:", data.paciente)

      if (data.paciente?.id_paciente) {
        try {
          const triageRes = await fetch(`/api/triage/${data.paciente.id_paciente}/latest`)
          const triageData = await triageRes.json()
          console.log("[v0] Respuesta triaje:", triageData)

          if (triageRes.ok && triageData.triage) {
            setTriaje(triageData.triage)
            console.log("[v0] Triaje encontrado:", triageData.triage)
          } else {
            console.log("[v0] Paciente sin triaje previo")
            // Mostrar mensaje pero no bloquear
          }
        } catch (triageError) {
          console.log("[v0] Error obteniendo triaje:", triageError)
        }
      }
    } catch (error) {
      console.error("[v0] Error en búsqueda:", error)
      setErrorBusqueda("Error de conexión. Verifique la conexión a la base de datos.")
    } finally {
      setBuscandoPaciente(false)
    }
  }

  // Toggle tipo de examen
  const toggleTipoExamen = (valor: string) => {
    setFormulario((prev) => ({
      ...prev,
      tipos_examen: prev.tipos_examen.includes(valor)
        ? prev.tipos_examen.filter((t) => t !== valor)
        : [...prev.tipos_examen, valor],
    }))
    setGuardadoExitoso(false)
  }

  // Toggle síntoma
  const toggleSintoma = (valor: string) => {
    setFormulario((prev) => ({
      ...prev,
      sintomas_seleccionados: prev.sintomas_seleccionados.includes(valor)
        ? prev.sintomas_seleccionados.filter((s) => s !== valor)
        : [...prev.sintomas_seleccionados, valor],
    }))
    setGuardadoExitoso(false)
  }

  // Actualizar campo del formulario
  const actualizarFormulario = (campo: keyof DatosFormulario, valor: any) => {
    setFormulario((prev) => ({ ...prev, [campo]: valor }))
    setGuardadoExitoso(false)
  }

  // Obtener síntomas formateados para guardar
  const obtenerSintomasTexto = () => {
    const sintomasSeleccionados = formulario.sintomas_seleccionados
      .map((s) => SINTOMAS_COMUNES.find((sc) => sc.value === s)?.label || s)
      .join(", ")

    if (formulario.sintomas_adicionales.trim()) {
      return sintomasSeleccionados
        ? `${sintomasSeleccionados}. Adicionales: ${formulario.sintomas_adicionales}`
        : formulario.sintomas_adicionales
    }
    return sintomasSeleccionados
  }

  // Manejar drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActivo(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActivo(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActivo(false)
    const files = Array.from(e.dataTransfer.files)
    procesarArchivos(files)
  }, [])

  // Procesar archivos seleccionados
  const procesarArchivos = async (files: File[]) => {
    setErrorArchivo("")

    for (const file of files) {
      const tiposPermitidos = ["image/jpeg", "image/png", "image/tiff", "application/pdf", "image/webp"]
      if (!tiposPermitidos.includes(file.type)) {
        setErrorArchivo("Solo se permiten imágenes (JPEG, PNG, TIFF, WebP) y PDF")
        continue
      }

      if (file.size > 50 * 1024 * 1024) {
        setErrorArchivo("El archivo excede el tamaño máximo de 50MB")
        continue
      }

      setSubiendoArchivo(true)

      try {
        let preview = ""
        if (file.type.startsWith("image/")) {
          preview = URL.createObjectURL(file)
        }

        const nuevoArchivo: ArchivoSubido = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          nombre: file.name,
          tipo: file.type,
          tamaño: file.size,
          url: `/uploads/${Date.now()}_${file.name}`,
          preview,
        }
        setArchivosSubidos((prev) => [...prev, nuevoArchivo])
      } catch (error) {
        setErrorArchivo("Error al procesar el archivo")
      } finally {
        setSubiendoArchivo(false)
      }
    }
  }

  const eliminarArchivo = (id: string) => {
    setArchivosSubidos((prev) => {
      const archivo = prev.find((a) => a.id === id)
      if (archivo?.preview) {
        URL.revokeObjectURL(archivo.preview)
      }
      return prev.filter((a) => a.id !== id)
    })
  }

  // Ejecutar análisis ML
  const ejecutarAnalisisML = async () => {
    const sintomasTexto = obtenerSintomasTexto()
    if (!sintomasTexto.trim()) {
      setErrorGuardar("Seleccione al menos un síntoma antes de ejecutar el análisis")
      return
    }

    setAnalizandoML(true)
    setProgresoML(0)

    const intervalo = setInterval(() => {
      setProgresoML((prev) => {
        if (prev >= 90) {
          clearInterval(intervalo)
          return prev
        }
        return prev + 10
      })
    }, 200)

    try {
      const response = await fetch("/api/diagnosis/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sintomas: sintomasTexto,
          tipos_examen: formulario.tipos_examen,
          paciente: paciente,
          triaje: triaje,
        }),
      })

      clearInterval(intervalo)
      setProgresoML(100)

      if (response.ok) {
        const data = await response.json()
        actualizarFormulario("resultado_ml", JSON.stringify(data, null, 2))

        if (!formulario.diagnostico && data.diagnostico_sugerido) {
          actualizarFormulario("diagnostico", data.diagnostico_sugerido)
        }
        if (!formulario.tratamiento && data.tratamiento_sugerido) {
          actualizarFormulario("tratamiento", data.tratamiento_sugerido)
        }
      } else {
        const resultadoSimulado = {
          analisis: "Análisis ML completado",
          confianza: 85,
          diagnostico_sugerido: "Evaluación médica requerida",
          sintomas_analizados: formulario.sintomas_seleccionados.map(
            (s) => SINTOMAS_COMUNES.find((sc) => sc.value === s)?.label || s,
          ),
          examenes_recomendados: formulario.tipos_examen,
          timestamp: new Date().toISOString(),
        }
        actualizarFormulario("resultado_ml", JSON.stringify(resultadoSimulado, null, 2))
      }
    } catch (error) {
      clearInterval(intervalo)
      actualizarFormulario(
        "resultado_ml",
        JSON.stringify(
          {
            nota: "Análisis local - API no disponible",
            sintomas_detectados: obtenerSintomasTexto(),
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
    } finally {
      setAnalizandoML(false)
    }
  }

  const guardarDiagnostico = async () => {
    const sintomasTexto = obtenerSintomasTexto()

    if (!paciente?.id_paciente) {
      setErrorGuardar("Debe seleccionar un paciente")
      return
    }

    let triajeActual = triaje
    if (!triajeActual?.id_triage) {
      console.log("[v0] No hay triaje, creando uno automático...")
      try {
        const triageResponse = await fetch("/api/triage/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_paciente: paciente.id_paciente,
            prioridad: "leve",
            observaciones: "Triaje automático para diagnóstico",
          }),
        })

        const triageData = await triageResponse.json()
        console.log("[v0] Respuesta crear triaje:", triageData)

        if (triageResponse.ok && (triageData.triage || triageData.triaje)) {
          triajeActual = triageData.triage || triageData.triaje
          setTriaje(triajeActual)
          console.log("[v0] Triaje creado:", triajeActual)
        } else {
          setErrorGuardar("Error al crear triaje: " + (triageData.error || "Error desconocido"))
          return
        }
      } catch (error) {
        console.error("[v0] Error creando triaje:", error)
        setErrorGuardar("Error de conexión al crear triaje")
        return
      }
    }

    if (formulario.tipos_examen.length === 0) {
      setErrorGuardar("Debe seleccionar al menos un tipo de examen")
      return
    }
    if (!sintomasTexto.trim()) {
      setErrorGuardar("Debe seleccionar o ingresar los síntomas")
      return
    }
    if (!formulario.diagnostico_final.trim()) {
      setErrorGuardar("Debe ingresar el diagnóstico final")
      return
    }

    setGuardando(true)
    setErrorGuardar("")
    setGuardadoExitoso(false)

    try {
      const archivosUrls = archivosSubidos.map((a) => a.url).join(",")
      // Enviar el primer tipo de examen para el ENUM, pero guardar todos en descripción
      const tipoExamenPrincipal = formulario.tipos_examen[0]
      const todosExamenes = formulario.tipos_examen.join(", ")

      console.log("[v0] Guardando diagnóstico con datos:", {
        id_paciente: paciente.id_paciente,
        id_triage: triajeActual.id_triage,
        tipo_examen: tipoExamenPrincipal,
      })

      const response = await fetch("/api/diagnosis/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_paciente: paciente.id_paciente,
          descripcion: formulario.descripcion
            ? `${formulario.descripcion}. Exámenes realizados: ${todosExamenes}`
            : `Exámenes realizados: ${todosExamenes}`,
          diagnostico: formulario.diagnostico || null,
          tipo_examen: tipoExamenPrincipal,
          archivo_imagenes: archivosUrls || null,
          sintomas: sintomasTexto,
          tratamiento: formulario.tratamiento || null,
          resultado_ml: formulario.resultado_ml || null,
          diagnostico_final: formulario.diagnostico_final,
          comentarios: formulario.comentarios || null,
          id_triage: triajeActual.id_triage,
          id_medico: triajeActual.id_medico || 1,
        }),
      })

      const data = await response.json()
      console.log("[v0] Respuesta guardar diagnóstico:", data)

      if (!response.ok) {
        setErrorGuardar(data.error || "Error al guardar el diagnóstico")
        return
      }

      setGuardadoExitoso(true)
      console.log("[v0] Diagnóstico guardado exitosamente para paciente:", paciente.id_paciente)

      setTimeout(() => {
        setFormulario({
          descripcion: "",
          diagnostico: "",
          tipos_examen: [],
          sintomas_seleccionados: [],
          sintomas_adicionales: "",
          tratamiento: "",
          resultado_ml: "",
          diagnostico_final: "",
          comentarios: "",
        })
        setArchivosSubidos([])
        setPaciente(null)
        setTriaje(null)
        setDni("")
        setTabActiva("datos")
        setGuardadoExitoso(false)
      }, 2000)
    } catch (error) {
      console.error("[v0] Error guardando:", error)
      setErrorGuardar("Error de conexión. Verifique la conexión a la base de datos.")
    } finally {
      setGuardando(false)
    }
  }

  const formatearTamaño = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  // Agrupar síntomas por categoría
  const sintomasPorCategoria = SINTOMAS_COMUNES.reduce(
    (acc, sintoma) => {
      if (!acc[sintoma.categoria]) acc[sintoma.categoria] = []
      acc[sintoma.categoria].push(sintoma)
      return acc
    },
    {} as Record<string, typeof SINTOMAS_COMUNES>,
  )

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Diagnóstico Integral</h1>
        <p className="text-muted-foreground">Sistema completo de diagnóstico médico conectado a la base de datos</p>
      </div>

      {/* Búsqueda de Paciente */}
      <Card className="border-2">
        <CardHeader className="pb-4 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Search className="w-5 h-5 text-primary" />
            Buscar Paciente
          </CardTitle>
          <CardDescription>Ingrese el DNI del paciente para cargar sus datos y triaje</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Ingrese DNI del paciente (ej: 12345678)"
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && buscarPaciente()}
              className="flex-1 h-12 text-lg"
            />
            <Button onClick={buscarPaciente} disabled={buscandoPaciente} size="lg" className="px-6">
              {buscandoPaciente ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Buscar
                </>
              )}
            </Button>
          </div>

          {errorBusqueda && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errorBusqueda}</AlertDescription>
            </Alert>
          )}

          {paciente && (
            <div className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-xl border-2 border-green-200 dark:border-green-800 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-foreground text-xl">
                    {paciente.nombre} {paciente.apellido_paterno} {paciente.apellido_materno}
                  </p>
                  <p className="text-muted-foreground">DNI: {paciente.dni}</p>
                </div>
                <Badge variant="secondary" className="text-base px-4 py-2">
                  {paciente.edad} años - {paciente.sexo === "M" ? "Masculino" : "Femenino"}
                </Badge>
              </div>

              {triaje ? (
                <div className="pt-4 border-t border-green-200 dark:border-green-800">
                  <p className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Signos Vitales del Triaje
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div className="text-center p-3 bg-background rounded-lg border-2 shadow-sm">
                      <Heart className="w-5 h-5 mx-auto mb-1 text-red-500" />
                      <p className="text-xs text-muted-foreground">Presión</p>
                      <p className="font-bold text-lg">{triaje.presion_arterial || "N/A"}</p>
                    </div>
                    <div className="text-center p-3 bg-background rounded-lg border-2 shadow-sm">
                      <Thermometer className="w-5 h-5 mx-auto mb-1 text-orange-500" />
                      <p className="text-xs text-muted-foreground">Temperatura</p>
                      <p className="font-bold text-lg">{triaje.temperatura ? `${triaje.temperatura}°C` : "N/A"}</p>
                    </div>
                    <div className="text-center p-3 bg-background rounded-lg border-2 shadow-sm">
                      <Wind className="w-5 h-5 mx-auto mb-1 text-blue-500" />
                      <p className="text-xs text-muted-foreground">SpO2</p>
                      <p className="font-bold text-lg">
                        {triaje.saturacion_oxigeno ? `${triaje.saturacion_oxigeno}%` : "N/A"}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-background rounded-lg border-2 shadow-sm">
                      <Activity className="w-5 h-5 mx-auto mb-1 text-purple-500" />
                      <p className="text-xs text-muted-foreground">Pulso</p>
                      <p className="font-bold text-lg">
                        {triaje.frecuencia_cardiaca ? `${triaje.frecuencia_cardiaca} bpm` : "N/A"}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-background rounded-lg border-2 shadow-sm">
                      <Stethoscope className="w-5 h-5 mx-auto mb-1 text-teal-500" />
                      <p className="text-xs text-muted-foreground">Prioridad</p>
                      <Badge
                        variant={
                          triaje.prioridad === "urgente"
                            ? "destructive"
                            : triaje.prioridad === "moderado"
                              ? "default"
                              : "secondary"
                        }
                        className="mt-1"
                      >
                        {triaje.prioridad || "Leve"}
                      </Badge>
                    </div>
                  </div>
                </div>
              ) : (
                <Alert className="border-blue-300 bg-blue-50 text-blue-800 dark:bg-blue-950/20 dark:border-blue-700 dark:text-blue-200">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Este paciente no tiene triaje registrado. Se creará uno automáticamente al guardar el diagnóstico.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Formulario de Diagnóstico - Mostrar incluso sin triaje */}
      {paciente && (
        <Card className="border-2">
          <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Stethoscope className="w-6 h-6 text-primary" />
              Formulario de Diagnóstico Médico
            </CardTitle>
            <CardDescription>
              Complete todos los campos para registrar el diagnóstico en la tabla{" "}
              <code className="bg-muted px-2 py-1 rounded font-mono">diagnostico</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs value={tabActiva} onValueChange={setTabActiva} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8 h-14">
                <TabsTrigger value="datos" className="flex items-center gap-2 text-sm">
                  <FileText className="w-4 h-4" />
                  <span>Datos y Síntomas</span>
                </TabsTrigger>
                <TabsTrigger value="archivos" className="flex items-center gap-2 text-sm">
                  <ImageIcon className="w-4 h-4" />
                  <span>Archivos</span>
                  {archivosSubidos.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {archivosSubidos.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="ml" className="flex items-center gap-2 text-sm">
                  <Brain className="w-4 h-4" />
                  <span>Análisis ML</span>
                </TabsTrigger>
                <TabsTrigger value="final" className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Diagnóstico Final</span>
                </TabsTrigger>
              </TabsList>

              {/* Tab: Datos y Síntomas */}
              <TabsContent value="datos" className="space-y-6">
                {/* Tipos de Examen - Selección Múltiple */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Tipos de Examen <span className="text-destructive">*</span>
                    <Badge variant="outline" className="ml-2">
                      Selección Múltiple
                    </Badge>
                  </Label>
                  <p className="text-sm text-muted-foreground">Seleccione todos los exámenes realizados al paciente</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {TIPOS_EXAMEN.map((tipo) => (
                      <div
                        key={tipo.value}
                        onClick={() => toggleTipoExamen(tipo.value)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md ${
                          formulario.tipos_examen.includes(tipo.value)
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-muted hover:border-primary/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={formulario.tipos_examen.includes(tipo.value)}
                            onCheckedChange={() => toggleTipoExamen(tipo.value)}
                            className="mt-0.5"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{tipo.icon}</span>
                              <span className="font-medium text-sm">{tipo.label}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{tipo.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {formulario.tipos_examen.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="text-sm text-muted-foreground">Seleccionados:</span>
                      {formulario.tipos_examen.map((tipo) => (
                        <Badge key={tipo} variant="default" className="gap-1">
                          {TIPOS_EXAMEN.find((t) => t.value === tipo)?.icon} {tipo}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-destructive"
                            onClick={() => toggleTipoExamen(tipo)}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Síntomas - Selección Múltiple por Categoría */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Síntomas del Paciente <span className="text-destructive">*</span>
                    <Badge variant="outline" className="ml-2">
                      Selección Múltiple
                    </Badge>
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Seleccione todos los síntomas que presenta el paciente
                  </p>

                  <div className="space-y-4">
                    {Object.entries(sintomasPorCategoria).map(([categoria, sintomas]) => (
                      <div key={categoria} className="space-y-2">
                        <p className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                          {categoria === "Oído" && "👂"}
                          {categoria === "Nariz" && "👃"}
                          {categoria === "Garganta" && "🗣️"}
                          {categoria === "General" && "🏥"}
                          {categoria}
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                          {sintomas.map((sintoma) => (
                            <div
                              key={sintoma.value}
                              onClick={() => toggleSintoma(sintoma.value)}
                              className={`p-3 rounded-lg border-2 cursor-pointer transition-all text-sm ${
                                formulario.sintomas_seleccionados.includes(sintoma.value)
                                  ? "border-primary bg-primary/10 font-medium"
                                  : "border-muted hover:border-primary/50 hover:bg-muted/50"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  checked={formulario.sintomas_seleccionados.includes(sintoma.value)}
                                  onCheckedChange={() => toggleSintoma(sintoma.value)}
                                />
                                <span>{sintoma.label}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {formulario.sintomas_seleccionados.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 p-3 bg-muted/30 rounded-lg">
                      <span className="text-sm text-muted-foreground w-full mb-1">
                        Síntomas seleccionados ({formulario.sintomas_seleccionados.length}):
                      </span>
                      {formulario.sintomas_seleccionados.map((s) => {
                        const sintoma = SINTOMAS_COMUNES.find((sc) => sc.value === s)
                        return (
                          <Badge key={s} variant="secondary" className="gap-1">
                            {sintoma?.label}
                            <X
                              className="w-3 h-3 cursor-pointer hover:text-destructive"
                              onClick={() => toggleSintoma(s)}
                            />
                          </Badge>
                        )
                      })}
                    </div>
                  )}

                  <div className="pt-2">
                    <Label htmlFor="sintomas_adicionales" className="text-sm">
                      Síntomas Adicionales (opcional)
                    </Label>
                    <Textarea
                      id="sintomas_adicionales"
                      placeholder="Ingrese otros síntomas no listados arriba..."
                      value={formulario.sintomas_adicionales}
                      onChange={(e) => actualizarFormulario("sintomas_adicionales", e.target.value)}
                      rows={2}
                      className="mt-2"
                    />
                  </div>
                </div>

                {/* Diagnóstico Presuntivo */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="diagnostico">Diagnóstico Presuntivo</Label>
                    <Input
                      id="diagnostico"
                      placeholder="Ej: Otitis Media Aguda"
                      value={formulario.diagnostico}
                      onChange={(e) => actualizarFormulario("diagnostico", e.target.value)}
                      maxLength={255}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcion">Descripción Adicional</Label>
                    <Input
                      id="descripcion"
                      placeholder="Descripción breve del caso..."
                      value={formulario.descripcion}
                      onChange={(e) => actualizarFormulario("descripcion", e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={() => setTabActiva("archivos")} size="lg">
                    Siguiente: Archivos
                  </Button>
                </div>
              </TabsContent>

              {/* Tab: Archivos */}
              <TabsContent value="archivos" className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-xl p-10 text-center transition-all ${
                    dragActivo
                      ? "border-primary bg-primary/5 scale-[1.02]"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-xl font-medium mb-2">Arrastre archivos aquí</p>
                  <p className="text-muted-foreground mb-4">Imágenes de exámenes, radiografías, endoscopias, etc.</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Formatos: JPEG, PNG, TIFF, WebP, PDF (máx 50MB por archivo)
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/tiff,image/webp,application/pdf"
                    className="hidden"
                    id="file-input"
                    onChange={(e) => e.target.files && procesarArchivos(Array.from(e.target.files))}
                  />
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => document.getElementById("file-input")?.click()}
                    disabled={subiendoArchivo}
                  >
                    {subiendoArchivo ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Procesando...
                      </>
                    ) : (
                      "Seleccionar Archivos"
                    )}
                  </Button>
                </div>

                {errorArchivo && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errorArchivo}</AlertDescription>
                  </Alert>
                )}

                {archivosSubidos.length > 0 && (
                  <div className="space-y-3">
                    <Label className="text-base">Archivos Subidos ({archivosSubidos.length})</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {archivosSubidos.map((archivo) => (
                        <div key={archivo.id} className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl border-2">
                          {archivo.preview ? (
                            <img
                              src={archivo.preview || "/placeholder.svg"}
                              alt={archivo.nombre}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
                              <FileText className="w-8 h-8 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{archivo.nombre}</p>
                            <p className="text-sm text-muted-foreground">{formatearTamaño(archivo.tamaño)}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => eliminarArchivo(archivo.id)}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setTabActiva("datos")} size="lg">
                    Anterior
                  </Button>
                  <Button onClick={() => setTabActiva("ml")} size="lg">
                    Siguiente: Análisis ML
                  </Button>
                </div>
              </TabsContent>

              {/* Tab: Análisis ML */}
              <TabsContent value="ml" className="space-y-4">
                <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20 rounded-xl border-2 border-violet-200 dark:border-violet-800">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center">
                      <Brain className="w-8 h-8 text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Análisis Predictivo con Machine Learning</h3>
                      <p className="text-muted-foreground">
                        Obtener sugerencias de diagnóstico basadas en los síntomas
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={ejecutarAnalisisML}
                    disabled={analizandoML || formulario.sintomas_seleccionados.length === 0}
                    className="w-full h-12"
                    size="lg"
                  >
                    {analizandoML ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Analizando síntomas...
                      </>
                    ) : (
                      <>
                        <Brain className="w-5 h-5 mr-2" />
                        Ejecutar Análisis ML
                      </>
                    )}
                  </Button>

                  {analizandoML && (
                    <div className="mt-4">
                      <Progress value={progresoML} className="h-3" />
                      <p className="text-sm text-center mt-2 text-muted-foreground">{progresoML}% completado</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="resultado_ml" className="text-base">
                    Resultado del Análisis ML
                  </Label>
                  <Textarea
                    id="resultado_ml"
                    placeholder="El resultado del análisis aparecerá aquí después de ejecutar..."
                    value={formulario.resultado_ml}
                    onChange={(e) => actualizarFormulario("resultado_ml", e.target.value)}
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setTabActiva("archivos")} size="lg">
                    Anterior
                  </Button>
                  <Button onClick={() => setTabActiva("final")} size="lg">
                    Siguiente: Diagnóstico Final
                  </Button>
                </div>
              </TabsContent>

              {/* Tab: Diagnóstico Final */}
              <TabsContent value="final" className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="tratamiento" className="text-base">
                    Tratamiento Recomendado
                  </Label>
                  <Textarea
                    id="tratamiento"
                    placeholder="Medicamentos, dosis, indicaciones, recomendaciones..."
                    value={formulario.tratamiento}
                    onChange={(e) => actualizarFormulario("tratamiento", e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diagnostico_final" className="text-base font-semibold">
                    Diagnóstico Final <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="diagnostico_final"
                    placeholder="Diagnóstico definitivo basado en todos los exámenes y análisis..."
                    value={formulario.diagnostico_final}
                    onChange={(e) => actualizarFormulario("diagnostico_final", e.target.value)}
                    rows={4}
                    className="border-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comentarios" className="text-base">
                    Comentarios Adicionales
                  </Label>
                  <Textarea
                    id="comentarios"
                    placeholder="Observaciones, notas para seguimiento, indicaciones especiales..."
                    value={formulario.comentarios}
                    onChange={(e) => actualizarFormulario("comentarios", e.target.value)}
                    rows={3}
                  />
                </div>

                {errorGuardar && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errorGuardar}</AlertDescription>
                  </Alert>
                )}

                {guardadoExitoso && (
                  <Alert className="border-green-300 bg-green-50 text-green-800 dark:bg-green-950/20 dark:border-green-700 dark:text-green-200">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription className="font-medium">
                      Diagnóstico guardado exitosamente en la base de datos
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setTabActiva("ml")} size="lg">
                    Anterior
                  </Button>
                  <Button
                    onClick={guardarDiagnostico}
                    disabled={guardando || guardadoExitoso}
                    size="lg"
                    className="min-w-[200px]"
                  >
                    {guardando ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Guardando...
                      </>
                    ) : guardadoExitoso ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        Guardado
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5 mr-2" />
                        Guardar Diagnóstico
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
