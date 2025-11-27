"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertCircle,
  Search,
  Plus,
  Edit2,
  Trash2,
  Activity,
  Thermometer,
  Heart,
  Wind,
  CheckCircle,
  User,
  Calendar,
  Scale,
  Ruler,
  Stethoscope,
  AlertTriangle,
  X,
} from "lucide-react"
import { determinePriority, calculateBMI } from "@/lib/triage-utils"

interface Triage {
  id_triage: number
  id_paciente: number
  id_medico: number
  id_asistente?: number
  presion_arterial: string
  temperatura: number
  frecuencia_cardiaca: number
  frecuencia_respiratoria: number
  saturacion_oxigeno: number
  peso: number
  altura: number
  observaciones: string
  fecha_triage: string
}

interface Patient {
  id_paciente: number
  dni: string
  nombre: string
  apellido_paterno: string
  apellido_materno?: string
  edad?: number
  sexo?: string
}

interface Medico {
  id_medico: number
  nombre: string
  apellido_paterno: string
  apellido_materno?: string
  especialidad?: string
}

interface Alergia {
  id_alergia: number
  id_paciente: number
  tipo_alergia: string
  descripcion: string
  gravedad: string
  fecha_registro: string
}

interface TriageManagementProps {
  userId?: number
  userRole?: "medico" | "asistente" | "admin"
}

export function TriageManagement({ userId = 1, userRole = "asistente" }: TriageManagementProps) {
  const [searchDNI, setSearchDNI] = useState("")
  const [searchError, setSearchError] = useState("")
  const [patient, setPatient] = useState<Patient | null>(null)
  const [triages, setTriages] = useState<Triage[]>([])
  const [medicos, setMedicos] = useState<Medico[]>([])
  const [alergias, setAlergias] = useState<Alergia[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingTriage, setEditingTriage] = useState<Triage | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [deleteAlergiaConfirm, setDeleteAlergiaConfirm] = useState<number | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [activeTab, setActiveTab] = useState("triaje")

  // Form data para triaje
  const [formData, setFormData] = useState({
    temperatura: "",
    presion_arterial: "120/80",
    frecuencia_cardiaca: "",
    frecuencia_respiratoria: "",
    saturacion_oxigeno: "",
    peso: "",
    altura: "",
    observaciones: "",
    id_medico: "",
  })
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})

  // Form data para alergia
  const [alergiaForm, setAlergiaForm] = useState({
    tipo_alergia: "",
    descripcion: "",
    gravedad: "leve",
  })
  const [showAlergiaForm, setShowAlergiaForm] = useState(false)

  // Cargar médicos al iniciar
  useEffect(() => {
    loadMedicos()
  }, [])

  const loadMedicos = async () => {
    try {
      const response = await fetch("/api/medicos/list")
      const data = await response.json()
      if (data.success) {
        setMedicos(data.medicos || [])
      }
    } catch (error) {
      console.error("[v0] Error loading medicos:", error)
    }
  }

  const handleSearchPatient = async (e: React.FormEvent) => {
    e.preventDefault()
    setSearchError("")
    setPatient(null)
    setTriages([])
    setAlergias([])

    if (!searchDNI.trim()) {
      setSearchError("Ingresa un DNI para buscar")
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/patients/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: searchDNI }),
      })

      const data = await response.json()

      if (!response.ok) {
        setSearchError(data.error || "Paciente no encontrado")
        return
      }

      setPatient(data.paciente)
      await Promise.all([loadTriages(data.paciente.id_paciente), loadAlergias(data.paciente.id_paciente)])
    } catch (error) {
      setSearchError("Error al buscar paciente")
    } finally {
      setLoading(false)
    }
  }

  const loadTriages = async (pacienteId: number) => {
    try {
      const response = await fetch("/api/triage/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pacienteId }),
      })

      const data = await response.json()
      if (data.success) {
        setTriages(data.triajes || [])
      }
    } catch (error) {
      console.error("[v0] Error loading triages:", error)
    }
  }

  const loadAlergias = async (pacienteId: number) => {
    try {
      const response = await fetch("/api/alergias/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pacienteId }),
      })

      const data = await response.json()
      if (data.success) {
        setAlergias(data.alergias || [])
      }
    } catch (error) {
      console.error("[v0] Error loading alergias:", error)
    }
  }

  const resetForm = () => {
    setFormData({
      temperatura: "",
      presion_arterial: "120/80",
      frecuencia_cardiaca: "",
      frecuencia_respiratoria: "",
      saturacion_oxigeno: "",
      peso: "",
      altura: "",
      observaciones: "",
      id_medico: "",
    })
    setFormErrors({})
  }

  const handleOpenCreate = () => {
    resetForm()
    setEditingTriage(null)
    setShowCreateForm(true)
  }

  const handleOpenEdit = (triage: Triage) => {
    setFormData({
      temperatura: triage.temperatura.toString(),
      presion_arterial: triage.presion_arterial,
      frecuencia_cardiaca: triage.frecuencia_cardiaca.toString(),
      frecuencia_respiratoria: triage.frecuencia_respiratoria?.toString() || "",
      saturacion_oxigeno: triage.saturacion_oxigeno?.toString() || "",
      peso: triage.peso?.toString() || "",
      altura: triage.altura?.toString() || "",
      observaciones: triage.observaciones || "",
      id_medico: triage.id_medico?.toString() || "",
    })
    setEditingTriage(triage)
    setShowCreateForm(true)
  }

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {}

    if (!formData.temperatura) errors.temperatura = "Requerido"
    if (!formData.frecuencia_cardiaca) errors.frecuencia_cardiaca = "Requerido"
    if (!formData.presion_arterial) errors.presion_arterial = "Requerido"
    if (!formData.id_medico) errors.id_medico = "Seleccione un médico"

    const temp = Number.parseFloat(formData.temperatura)
    if (temp && (temp < 35 || temp > 42)) {
      errors.temperatura = "Fuera de rango (35-42°C)"
    }

    const hr = Number.parseInt(formData.frecuencia_cardiaca)
    if (hr && (hr < 40 || hr > 200)) {
      errors.frecuencia_cardiaca = "Fuera de rango (40-200 lpm)"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !patient) return

    setLoading(true)
    try {
      if (editingTriage) {
        const response = await fetch(`/api/triage/update/${editingTriage.id_triage}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            presion_arterial: formData.presion_arterial,
            temperatura: Number.parseFloat(formData.temperatura),
            frecuencia_cardiaca: Number.parseInt(formData.frecuencia_cardiaca),
            frecuencia_respiratoria: Number.parseInt(formData.frecuencia_respiratoria) || 0,
            saturacion_oxigeno: Number.parseInt(formData.saturacion_oxigeno) || 0,
            peso: Number.parseFloat(formData.peso) || 0,
            altura: Number.parseFloat(formData.altura) || 0,
            observaciones: formData.observaciones,
            id_medico: Number.parseInt(formData.id_medico) || null,
          }),
        })

        if (response.ok) {
          setMessage({ type: "success", text: "Triaje actualizado correctamente" })
          await loadTriages(patient.id_paciente)
        } else {
          setMessage({ type: "error", text: "Error al actualizar triaje" })
        }
      } else {
        const response = await fetch("/api/triage/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pacienteId: patient.id_paciente,
            asistenteId: userRole === "asistente" ? userId : null,
            medicoId: Number.parseInt(formData.id_medico) || null,
            presionArterial: formData.presion_arterial,
            temperatura: formData.temperatura,
            frecuenciaCardiaca: formData.frecuencia_cardiaca,
            frecuenciaRespiratoria: formData.frecuencia_respiratoria,
            saturacionOxigeno: formData.saturacion_oxigeno,
            peso: formData.peso,
            altura: formData.altura,
            observaciones: formData.observaciones,
          }),
        })

        if (response.ok) {
          setMessage({ type: "success", text: "Triaje creado correctamente" })
          await loadTriages(patient.id_paciente)
        } else {
          setMessage({ type: "error", text: "Error al crear triaje" })
        }
      }

      setShowCreateForm(false)
      resetForm()
    } catch (error) {
      setMessage({ type: "error", text: "Error de conexión" })
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handleDelete = async (triageId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/triage/delete/${triageId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setMessage({ type: "success", text: "Triaje eliminado correctamente" })
        if (patient) {
          await loadTriages(patient.id_paciente)
        }
      } else {
        setMessage({ type: "error", text: "Error al eliminar triaje" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error de conexión" })
    } finally {
      setDeleteConfirm(null)
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  // Funciones para alergias
  const handleCreateAlergia = async () => {
    if (!patient || !alergiaForm.tipo_alergia) {
      setMessage({ type: "error", text: "Ingrese el tipo de alergia" })
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/alergias/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pacienteId: patient.id_paciente,
          tipoAlergia: alergiaForm.tipo_alergia,
          descripcion: alergiaForm.descripcion,
          gravedad: alergiaForm.gravedad,
        }),
      })

      if (response.ok) {
        setMessage({ type: "success", text: "Alergia registrada correctamente" })
        await loadAlergias(patient.id_paciente)
        setAlergiaForm({ tipo_alergia: "", descripcion: "", gravedad: "leve" })
        setShowAlergiaForm(false)
      } else {
        setMessage({ type: "error", text: "Error al registrar alergia" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error de conexión" })
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handleDeleteAlergia = async (alergiaId: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/alergias/delete/${alergiaId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setMessage({ type: "success", text: "Alergia eliminada correctamente" })
        if (patient) {
          await loadAlergias(patient.id_paciente)
        }
      } else {
        setMessage({ type: "error", text: "Error al eliminar alergia" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error de conexión" })
    } finally {
      setDeleteAlergiaConfirm(null)
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const getPriorityBadge = (triage: Triage) => {
    const priority = determinePriority({
      temperatura: triage.temperatura,
      presionArterial: triage.presion_arterial,
      frecuenciaCardiaca: triage.frecuencia_cardiaca,
      frecuenciaRespiratoria: triage.frecuencia_respiratoria || 16,
      peso: triage.peso || 70,
      altura: triage.altura || 170,
    })

    const colors = {
      leve: "bg-green-100 text-green-800 border-green-200",
      moderado: "bg-yellow-100 text-yellow-800 border-yellow-200",
      grave: "bg-red-100 text-red-800 border-red-200",
    }

    return (
      <Badge className={colors[priority.nivel]}>
        {priority.nivel.charAt(0).toUpperCase() + priority.nivel.slice(1)}
      </Badge>
    )
  }

  const getGravedadBadge = (gravedad: string) => {
    const colors: { [key: string]: string } = {
      leve: "bg-green-100 text-green-800 border-green-200",
      moderada: "bg-yellow-100 text-yellow-800 border-yellow-200",
      grave: "bg-red-100 text-red-800 border-red-200",
    }
    return (
      <Badge className={colors[gravedad] || colors.leve}>{gravedad.charAt(0).toUpperCase() + gravedad.slice(1)}</Badge>
    )
  }

  const getMedicoName = (medicoId: number) => {
    const medico = medicos.find((m) => m.id_medico === medicoId)
    if (medico) {
      return `Dr. ${medico.nombre} ${medico.apellido_paterno}`
    }
    return `ID: ${medicoId}`
  }

  const bmi =
    formData.peso && formData.altura
      ? calculateBMI(Number.parseFloat(formData.peso), Number.parseFloat(formData.altura))
      : null

  return (
    <div className="space-y-6">
      {/* Messages */}
      {message && (
        <Alert className={message.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          <div className="flex gap-2">
            {message.type === "success" ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={message.type === "success" ? "text-green-800" : "text-red-800"}>
              {message.text}
            </AlertDescription>
          </div>
        </Alert>
      )}

      {/* Search Patient */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Buscar Paciente para Triaje
          </CardTitle>
          <CardDescription>Ingresa el DNI del paciente para gestionar sus triajes y alergias</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearchPatient} className="flex gap-2">
            <Input
              value={searchDNI}
              onChange={(e) => setSearchDNI(e.target.value)}
              placeholder="Ingresa el DNI del paciente"
              className="flex-1"
            />
            <Button type="submit" disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </form>

          {searchError && (
            <Alert className="mt-4 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{searchError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Patient Info & Tabs */}
      {patient && (
        <>
          {/* Patient Card */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {patient.nombre} {patient.apellido_paterno} {patient.apellido_materno || ""}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">DNI:</span>
                  <p className="font-semibold">{patient.dni}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Edad:</span>
                  <p className="font-semibold">{patient.edad || "N/A"} años</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Sexo:</span>
                  <p className="font-semibold">{patient.sexo === "M" ? "Masculino" : "Femenino"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">ID Paciente:</span>
                  <p className="font-semibold">{patient.id_paciente}</p>
                </div>
              </div>

              {/* Alergias Badge */}
              {alergias.length > 0 && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-800">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-semibold">Alergias Registradas:</span>
                    <div className="flex flex-wrap gap-1">
                      {alergias.map((a) => (
                        <Badge key={a.id_alergia} variant="destructive" className="text-xs">
                          {a.tipo_alergia}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tabs for Triaje and Alergias */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="triaje" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Triajes ({triages.length})
              </TabsTrigger>
              <TabsTrigger value="alergias" className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Alergias ({alergias.length})
              </TabsTrigger>
            </TabsList>

            {/* Triaje Tab */}
            <TabsContent value="triaje" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Historial de Triajes
                </h3>
                <Button onClick={handleOpenCreate}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Triaje
                </Button>
              </div>

              {triages.length > 0 ? (
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>
                            <div className="flex items-center gap-1">
                              <Thermometer className="w-4 h-4" />
                              Temp.
                            </div>
                          </TableHead>
                          <TableHead>
                            <div className="flex items-center gap-1">
                              <Heart className="w-4 h-4" />
                              F.C.
                            </div>
                          </TableHead>
                          <TableHead>P.A.</TableHead>
                          <TableHead>
                            <div className="flex items-center gap-1">
                              <Wind className="w-4 h-4" />
                              Sat O₂
                            </div>
                          </TableHead>
                          <TableHead>Prioridad</TableHead>
                          <TableHead>
                            <div className="flex items-center gap-1">
                              <Stethoscope className="w-4 h-4" />
                              Médico
                            </div>
                          </TableHead>
                          <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {triages.map((triage) => (
                          <TableRow key={triage.id_triage}>
                            <TableCell className="font-medium">{triage.id_triage}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm">
                                <Calendar className="w-3 h-3" />
                                {new Date(triage.fecha_triage).toLocaleDateString("es-ES")}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(triage.fecha_triage).toLocaleTimeString("es-ES")}
                              </div>
                            </TableCell>
                            <TableCell>{triage.temperatura}°C</TableCell>
                            <TableCell>{triage.frecuencia_cardiaca} lpm</TableCell>
                            <TableCell>{triage.presion_arterial}</TableCell>
                            <TableCell>{triage.saturacion_oxigeno ? `${triage.saturacion_oxigeno}%` : "N/A"}</TableCell>
                            <TableCell>{getPriorityBadge(triage)}</TableCell>
                            <TableCell className="text-sm">{getMedicoName(triage.id_medico)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleOpenEdit(triage)}>
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => setDeleteConfirm(triage.id_triage)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Activity className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No hay triajes registrados para este paciente</p>
                    <Button onClick={handleOpenCreate}>
                      <Plus className="w-4 h-4 mr-2" />
                      Crear Primer Triaje
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Alergias Tab */}
            <TabsContent value="alergias" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Alergias del Paciente
                </h3>
                <Button onClick={() => setShowAlergiaForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Alergia
                </Button>
              </div>

              {alergias.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {alergias.map((alergia) => (
                    <Card key={alergia.id_alergia} className="relative">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                            {alergia.tipo_alergia}
                          </CardTitle>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteAlergiaConfirm(alergia.id_alergia)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Gravedad:</span>
                            {getGravedadBadge(alergia.gravedad)}
                          </div>
                          {alergia.descripcion && (
                            <p className="text-sm text-muted-foreground">{alergia.descripcion}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            Registrada: {new Date(alergia.fecha_registro).toLocaleDateString("es-ES")}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <AlertTriangle className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No hay alergias registradas para este paciente</p>
                    <Button onClick={() => setShowAlergiaForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Agregar Primera Alergia
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* Create/Edit Triage Dialog */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              {editingTriage ? "Editar Triaje" : "Crear Nuevo Triaje"}
            </DialogTitle>
            <DialogDescription>
              {patient && (
                <span>
                  Paciente: {patient.nombre} {patient.apellido_paterno} (DNI: {patient.dni})
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            {/* Médico Select - REQUIRED */}
            <div className="col-span-2 space-y-2">
              <Label htmlFor="id_medico" className="flex items-center gap-1">
                <Stethoscope className="w-4 h-4" />
                Médico Asignado *
              </Label>
              <Select
                value={formData.id_medico}
                onValueChange={(value) => setFormData({ ...formData, id_medico: value })}
              >
                <SelectTrigger className={formErrors.id_medico ? "border-red-500" : ""}>
                  <SelectValue placeholder="Seleccione un médico" />
                </SelectTrigger>
                <SelectContent>
                  {medicos.map((medico) => (
                    <SelectItem key={medico.id_medico} value={medico.id_medico.toString()}>
                      Dr. {medico.nombre} {medico.apellido_paterno} {medico.apellido_materno || ""}
                      {medico.especialidad && ` - ${medico.especialidad}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.id_medico && <p className="text-xs text-red-500">{formErrors.id_medico}</p>}
            </div>

            {/* Temperatura */}
            <div className="space-y-2">
              <Label htmlFor="temperatura" className="flex items-center gap-1">
                <Thermometer className="w-4 h-4" />
                Temperatura (°C) *
              </Label>
              <Input
                id="temperatura"
                type="number"
                step="0.1"
                min="35"
                max="42"
                placeholder="37.0"
                value={formData.temperatura}
                onChange={(e) => setFormData({ ...formData, temperatura: e.target.value })}
                className={formErrors.temperatura ? "border-red-500" : ""}
              />
              {formErrors.temperatura && <p className="text-xs text-red-500">{formErrors.temperatura}</p>}
            </div>

            {/* Frecuencia Cardíaca */}
            <div className="space-y-2">
              <Label htmlFor="frecuencia_cardiaca" className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                Frecuencia Cardíaca (lpm) *
              </Label>
              <Input
                id="frecuencia_cardiaca"
                type="number"
                min="40"
                max="200"
                placeholder="70"
                value={formData.frecuencia_cardiaca}
                onChange={(e) => setFormData({ ...formData, frecuencia_cardiaca: e.target.value })}
                className={formErrors.frecuencia_cardiaca ? "border-red-500" : ""}
              />
              {formErrors.frecuencia_cardiaca && (
                <p className="text-xs text-red-500">{formErrors.frecuencia_cardiaca}</p>
              )}
            </div>

            {/* Presión Arterial */}
            <div className="space-y-2">
              <Label htmlFor="presion_arterial">Presión Arterial (mmHg) *</Label>
              <Input
                id="presion_arterial"
                placeholder="120/80"
                value={formData.presion_arterial}
                onChange={(e) => setFormData({ ...formData, presion_arterial: e.target.value })}
                className={formErrors.presion_arterial ? "border-red-500" : ""}
              />
            </div>

            {/* Saturación de Oxígeno */}
            <div className="space-y-2">
              <Label htmlFor="saturacion_oxigeno" className="flex items-center gap-1">
                <Wind className="w-4 h-4" />
                Saturación O₂ (%)
              </Label>
              <Input
                id="saturacion_oxigeno"
                type="number"
                min="70"
                max="100"
                placeholder="98"
                value={formData.saturacion_oxigeno}
                onChange={(e) => setFormData({ ...formData, saturacion_oxigeno: e.target.value })}
              />
            </div>

            {/* Frecuencia Respiratoria */}
            <div className="space-y-2">
              <Label htmlFor="frecuencia_respiratoria">Frecuencia Respiratoria (rpm)</Label>
              <Input
                id="frecuencia_respiratoria"
                type="number"
                min="8"
                max="40"
                placeholder="16"
                value={formData.frecuencia_respiratoria}
                onChange={(e) => setFormData({ ...formData, frecuencia_respiratoria: e.target.value })}
              />
            </div>

            {/* Peso */}
            <div className="space-y-2">
              <Label htmlFor="peso" className="flex items-center gap-1">
                <Scale className="w-4 h-4" />
                Peso (kg)
              </Label>
              <Input
                id="peso"
                type="number"
                step="0.1"
                min="20"
                max="300"
                placeholder="70"
                value={formData.peso}
                onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
              />
            </div>

            {/* Altura */}
            <div className="space-y-2">
              <Label htmlFor="altura" className="flex items-center gap-1">
                <Ruler className="w-4 h-4" />
                Altura (cm)
              </Label>
              <Input
                id="altura"
                type="number"
                min="50"
                max="250"
                placeholder="170"
                value={formData.altura}
                onChange={(e) => setFormData({ ...formData, altura: e.target.value })}
              />
            </div>

            {/* IMC Display */}
            {bmi && (
              <div className="col-span-2 bg-muted p-3 rounded-md">
                <p className="text-sm">
                  <strong>IMC Calculado:</strong> {bmi.toFixed(1)} kg/m²
                  {bmi < 18.5 && " - Bajo peso"}
                  {bmi >= 18.5 && bmi < 25 && " - Peso normal"}
                  {bmi >= 25 && bmi < 30 && " - Sobrepeso"}
                  {bmi >= 30 && " - Obesidad"}
                </p>
              </div>
            )}

            {/* Observaciones */}
            <div className="col-span-2 space-y-2">
              <Label htmlFor="observaciones">Observaciones</Label>
              <Textarea
                id="observaciones"
                placeholder="Observaciones adicionales del triaje..."
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                className="min-h-24"
              />
            </div>

            {/* Info del asistente */}
            {userRole === "asistente" && (
              <div className="col-span-2 bg-blue-50 border border-blue-200 p-3 rounded-md">
                <p className="text-sm text-blue-800">
                  <strong>ID Asistente:</strong> {userId} (se guardará automáticamente)
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateForm(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "Guardando..." : editingTriage ? "Actualizar" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Alergia Dialog */}
      <Dialog open={showAlergiaForm} onOpenChange={setShowAlergiaForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Agregar Alergia
            </DialogTitle>
            <DialogDescription>
              {patient && (
                <span>
                  Paciente: {patient.nombre} {patient.apellido_paterno}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="tipo_alergia">Tipo de Alergia *</Label>
              <Input
                id="tipo_alergia"
                placeholder="Ej: Penicilina, Polen, Mariscos..."
                value={alergiaForm.tipo_alergia}
                onChange={(e) => setAlergiaForm({ ...alergiaForm, tipo_alergia: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gravedad">Gravedad</Label>
              <Select
                value={alergiaForm.gravedad}
                onValueChange={(value) => setAlergiaForm({ ...alergiaForm, gravedad: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione gravedad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="leve">Leve</SelectItem>
                  <SelectItem value="moderada">Moderada</SelectItem>
                  <SelectItem value="grave">Grave</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción (opcional)</Label>
              <Textarea
                id="descripcion"
                placeholder="Descripción adicional de la alergia..."
                value={alergiaForm.descripcion}
                onChange={(e) => setAlergiaForm({ ...alergiaForm, descripcion: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAlergiaForm(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateAlergia} disabled={loading}>
              {loading ? "Guardando..." : "Guardar Alergia"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Triage Confirmation */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro de que desea eliminar este triaje? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={loading}
            >
              {loading ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Alergia Confirmation */}
      <Dialog open={deleteAlergiaConfirm !== null} onOpenChange={() => setDeleteAlergiaConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro de que desea eliminar esta alergia? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAlergiaConfirm(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteAlergiaConfirm && handleDeleteAlergia(deleteAlergiaConfirm)}
              disabled={loading}
            >
              {loading ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
