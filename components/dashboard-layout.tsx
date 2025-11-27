"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Dashboard } from "@/components/dashboard/main-dashboard"
import { ReportGenerator } from "@/components/reports/report-generator"
import { PatientList } from "@/components/patients/patient-list"
import { PatientForm } from "@/components/patients/patient-form"
import { PatientHistory } from "@/components/patients/patient-history"
import { AIModelInfo } from "@/components/diagnosis/ai-model-info"
import { ThesisValidationPanel } from "@/components/validation/thesis-validation-panel"
import { AdvancedAnalytics } from "@/components/statistics/advanced-analytics"
import { MedicalCalendar } from "@/components/scheduling/medical-calendar"
import { ComprehensiveDiagnosis } from "@/components/diagnosis/comprehensive-diagnosis"
import { PatientManagement } from "@/components/patients/patient-management"
import { MedicalDiagnosisForm } from "@/components/diagnosis/medical-diagnosis-form"

interface Patient {
  id: string
  nombre: string
  apellido: string
  edad: number
  cedula: string
  genero: "M" | "F"
  telefono: string
  email: string
  diagnostico: string
  fecha_ingreso: string
}

interface MedicalRecord {
  id: string
  patientId: string
  fecha: string
  tipo: string
  contenido: string
  medico: string
}

interface DashboardLayoutProps {
  role: "medico" | "asistente" | "admin"
  userName: string
  onLogout: () => void
}

export function DashboardLayout({ role, userName, onLogout }: DashboardLayoutProps) {
  const [currentModule, setCurrentModule] = useState("dashboard")
  const [patients, setPatients] = useState<Patient[]>([])
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([])
  const [viewMode, setViewMode] = useState<"list" | "form" | "history">("list")
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null)

  useEffect(() => {
    const savedPatients = localStorage.getItem("patients")
    const savedRecords = localStorage.getItem("medicalRecords")
    if (savedPatients) setPatients(JSON.parse(savedPatients))
    if (savedRecords) setMedicalRecords(JSON.parse(savedRecords))
  }, [])

  useEffect(() => {
    localStorage.setItem("patients", JSON.stringify(patients))
  }, [patients])

  useEffect(() => {
    localStorage.setItem("medicalRecords", JSON.stringify(medicalRecords))
  }, [medicalRecords])

  const handleAddPatient = (patientData: Omit<Patient, "id">) => {
    const newPatient: Patient = {
      ...patientData,
      id: Date.now().toString(),
    }
    setPatients([...patients, newPatient])
    setViewMode("list")
  }

  const handleEditPatient = (patientData: Omit<Patient, "id">) => {
    if (editingPatientId) {
      setPatients(patients.map((p) => (p.id === editingPatientId ? { ...p, ...patientData } : p)))
      setViewMode("list")
      setEditingPatientId(null)
    }
  }

  const handleDeletePatient = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar este paciente?")) {
      setPatients(patients.filter((p) => p.id !== id))
      setMedicalRecords(medicalRecords.filter((r) => r.patientId !== id))
    }
  }

  const handleSelectPatient = (id: string) => {
    setSelectedPatientId(id)
    setViewMode("history")
  }

  const handleEditPatientClick = (id: string) => {
    setEditingPatientId(id)
    setViewMode("form")
  }

  const handleAddMedicalRecord = (record: Omit<MedicalRecord, "id">) => {
    const newRecord: MedicalRecord = {
      ...record,
      id: Date.now().toString(),
    }
    setMedicalRecords([...medicalRecords, newRecord])
  }

  const renderPatientsModule = () => {
    if (viewMode === "form") {
      const editingPatient = editingPatientId ? patients.find((p) => p.id === editingPatientId) : undefined
      return (
        <PatientForm
          patient={editingPatient}
          onSubmit={editingPatient ? handleEditPatient : handleAddPatient}
          onCancel={() => {
            setViewMode("list")
            setEditingPatientId(null)
          }}
        />
      )
    }

    if (viewMode === "history" && selectedPatientId) {
      const patient = patients.find((p) => p.id === selectedPatientId)
      if (!patient) return null
      const patientRecords = medicalRecords.filter((r) => r.patientId === patient.id)
      return (
        <PatientHistory
          patient={patient}
          records={patientRecords}
          onAddRecord={handleAddMedicalRecord}
          onBack={() => {
            setViewMode("list")
            setSelectedPatientId(null)
          }}
        />
      )
    }

    return (
      <PatientList
        patients={patients}
        onSelectPatient={handleSelectPatient}
        onEditPatient={handleEditPatientClick}
        onDeletePatient={handleDeletePatient}
        onAddNew={() => {
          setEditingPatientId(null)
          setViewMode("form")
        }}
        role={role}
      />
    )
  }

  const renderModule = () => {
    switch (currentModule) {
      case "diagnostico":
        return (
          <div className="p-6">
            <MedicalDiagnosisForm />
          </div>
        )
      case "analysis":
        return (
          <div className="p-6">
            <ComprehensiveDiagnosis />
          </div>
        )
      case "ai-model":
        return (
          <div className="p-6">
            <AIModelInfo />
          </div>
        )
      case "validation":
        return (
          <div className="p-6">
            <ThesisValidationPanel />
          </div>
        )
      case "stats":
        return (
          <div className="p-6">
            <AdvancedAnalytics />
          </div>
        )
      case "scheduling":
        return (
          <div className="p-6">
            <MedicalCalendar />
          </div>
        )
      case "patients":
        return (
          <div className="p-6">
            <PatientManagement />
          </div>
        )
      case "reports":
        return (
          <div className="p-6">
            <ReportGenerator role={role} />
          </div>
        )
      default:
        return <Dashboard role={role} userName={userName} />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentModule={currentModule} onModuleChange={setCurrentModule} role={role} />
      <div className="flex-1 flex flex-col">
        <Header userName={userName} role={role} onLogout={onLogout} />
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">{renderModule()}</main>
      </div>
    </div>
  )
}
