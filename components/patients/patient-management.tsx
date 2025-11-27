"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Search, AlertCircle, CheckCircle, Activity } from "lucide-react"
import { PatientForm } from "./patient-form-updated"
import { PatientSearchView } from "./patient-search-view"
import { TriageManagement } from "@/components/triage/triage-management"

interface PatientManagementProps {
  userId?: number
  userRole?: "medico" | "asistente" | "admin"
}

export function PatientManagement({ userId = 1, userRole = "asistente" }: PatientManagementProps) {
  const [activeTab, setActiveTab] = useState("search")
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/patients/list")
      const data = await response.json()
      if (data.success) {
        setPatients(data.pacientes || [])
      }
    } catch (error) {
      console.error("[v0] Error loading patients:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePatientCreated = () => {
    loadPatients()
    setMessage({ type: "success", text: "Paciente registrado exitosamente" })
    setActiveTab("search")
    setTimeout(() => setMessage(null), 3000)
  }

  return (
    <div className="space-y-6">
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="search">
            <Search className="w-4 h-4 mr-2" />
            Buscar Paciente
          </TabsTrigger>
          <TabsTrigger value="register">
            <Plus className="w-4 h-4 mr-2" />
            Registrar Paciente
          </TabsTrigger>
          <TabsTrigger value="triage">
            <Activity className="w-4 h-4 mr-2" />
            Crear Triaje
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-4">
          <PatientSearchView patients={patients} loading={loading} />
        </TabsContent>

        <TabsContent value="register" className="space-y-4">
          <PatientForm onSuccess={handlePatientCreated} />
        </TabsContent>

        <TabsContent value="triage" className="space-y-4">
          <TriageManagement userId={userId} userRole={userRole} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
