"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Plus } from "lucide-react"

interface Patient {
  id?: string
  nombre: string
  apellido: string
  cedula: string
  edad: number
  genero: "M" | "F"
}

interface MedicalRecord {
  id: string
  patientId: string
  fecha: string
  tipo: string
  contenido: string
  medico: string
}

interface PatientHistoryProps {
  patient: Patient
  records: MedicalRecord[]
  onAddRecord: (record: Omit<MedicalRecord, "id">) => void
  onBack: () => void
}

export function PatientHistory({ patient, records, onAddRecord, onBack }: PatientHistoryProps) {
  const [newRecord, setNewRecord] = useState({
    tipo: "Consulta",
    contenido: "",
    medico: "",
  })

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault()
    if (newRecord.contenido && newRecord.medico) {
      onAddRecord({
        patientId: patient.id || patient.cedula,
        fecha: new Date().toISOString().split("T")[0],
        tipo: newRecord.tipo,
        contenido: newRecord.contenido,
        medico: newRecord.medico,
      })
      setNewRecord({ tipo: "Consulta", contenido: "", medico: "" })
    }
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver
      </Button>

      <div className="grid grid-cols-4 gap-4 mb-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Nombre</p>
            <p className="text-lg font-semibold">
              {patient.nombre} {patient.apellido}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Cédula</p>
            <p className="text-lg font-semibold">{patient.cedula}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Edad</p>
            <p className="text-lg font-semibold">{patient.edad} años</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Género</p>
            <p className="text-lg font-semibold">{patient.genero === "M" ? "Masculino" : "Femenino"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agregar Registro Médico</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddRecord} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tipo de Registro</label>
                <select
                  value={newRecord.tipo}
                  onChange={(e) => setNewRecord({ ...newRecord, tipo: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                >
                  <option>Consulta</option>
                  <option>Diagnóstico</option>
                  <option>Procedimiento</option>
                  <option>Seguimiento</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Médico/Especialista</label>
                <Input
                  value={newRecord.medico}
                  onChange={(e) => setNewRecord({ ...newRecord, medico: e.target.value })}
                  placeholder="Dr. García"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Contenido del Registro</label>
              <textarea
                value={newRecord.contenido}
                onChange={(e) => setNewRecord({ ...newRecord, contenido: e.target.value })}
                placeholder="Describe los hallazgos, síntomas, tratamiento..."
                className="w-full h-32 px-3 py-2 border rounded-lg bg-background resize-none"
                required
              />
            </div>

            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Guardar Registro
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Historial Médico ({records.length})</h2>
        {records.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Sin registros médicos</p>
            </CardContent>
          </Card>
        ) : (
          records.map((record) => (
            <Card key={record.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-lg">{record.tipo}</p>
                    <p className="text-sm text-muted-foreground">
                      {record.medico} - {record.fecha}
                    </p>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap">{record.contenido}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
