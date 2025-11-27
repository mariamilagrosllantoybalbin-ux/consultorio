"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Plus } from "lucide-react"

interface Patient {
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

interface MedicalNotesProps {
  patient: Patient
  records: MedicalRecord[]
  onAddNote: (record: Omit<MedicalRecord, "id">) => void
  onBack: () => void
}

export function MedicalNotes({ patient, records, onAddNote, onBack }: MedicalNotesProps) {
  const [newNote, setNewNote] = useState({
    contenido: "",
    medico: "",
  })

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (newNote.contenido && newNote.medico) {
      onAddNote({
        patientId: patient.cedula,
        fecha: new Date().toISOString().split("T")[0],
        tipo: "Nota Médica",
        contenido: newNote.contenido,
        medico: newNote.medico,
      })
      setNewNote({ contenido: "", medico: "" })
    }
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver
      </Button>

      <Card className="bg-primary/5">
        <CardContent className="pt-6">
          <h2 className="text-2xl font-bold">
            {patient.nombre} {patient.apellido}
          </h2>
          <p className="text-muted-foreground">Cédula: {patient.cedula}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Nueva Nota Médica</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddNote} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Médico/Especialista</label>
              <Input
                value={newNote.medico}
                onChange={(e) => setNewNote({ ...newNote, medico: e.target.value })}
                placeholder="Dr. García"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Nota</label>
              <textarea
                value={newNote.contenido}
                onChange={(e) => setNewNote({ ...newNote, contenido: e.target.value })}
                placeholder="Escribe la nota médica..."
                className="w-full h-40 px-3 py-2 border rounded-lg bg-background resize-none"
                required
              />
            </div>

            <Button type="submit" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Guardar Nota
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Notas Médicas Previas</h2>
        {records.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Sin notas registradas</p>
            </CardContent>
          </Card>
        ) : (
          records.map((record) => (
            <Card key={record.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-semibold">{record.medico}</p>
                  <p className="text-sm text-muted-foreground">{record.fecha}</p>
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
