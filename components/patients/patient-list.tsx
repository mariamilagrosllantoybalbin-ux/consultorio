"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Eye, Edit, Trash2, Search } from "lucide-react"
import { useState } from "react"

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

interface PatientListProps {
  patients: Patient[]
  onSelectPatient: (id: string) => void
  onEditPatient: (id: string) => void
  onDeletePatient: (id: string) => void
  onAddNew: () => void
  role: string
}

export function PatientList({
  patients,
  onSelectPatient,
  onEditPatient,
  onDeletePatient,
  onAddNew,
  role,
}: PatientListProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredPatients = patients.filter(
    (p) =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.cedula.includes(searchTerm),
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Pacientes</h1>
          <p className="text-muted-foreground">Total de pacientes: {patients.length}</p>
        </div>
        <Button onClick={onAddNew} size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Paciente
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar Paciente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar por nombre, apellido o cédula..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {filteredPatients.map((patient) => (
          <Card key={patient.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">
                        {patient.nombre} {patient.apellido}
                      </h3>
                      <p className="text-sm text-muted-foreground">Cédula: {patient.cedula}</p>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">{patient.edad} años</p>
                      <p className="text-muted-foreground">{patient.genero === "M" ? "Masculino" : "Femenino"}</p>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">Diagnóstico</p>
                      <p className="text-secondary">{patient.diagnostico}</p>
                    </div>
                    <div className="text-sm text-right">
                      <p className="font-medium">{patient.fecha_ingreso}</p>
                      <p className="text-muted-foreground">{patient.telefono}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button variant="outline" size="sm" onClick={() => onSelectPatient(patient.id)}>
                    <Eye className="h-4 w-4 mr-1" />
                    Ver
                  </Button>
                  {role !== "asistente" && (
                    <Button variant="outline" size="sm" onClick={() => onEditPatient(patient.id)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                  )}
                  {role === "admin" && (
                    <Button variant="destructive" size="sm" onClick={() => onDeletePatient(patient.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPatients.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No hay pacientes registrados</p>
            <Button onClick={onAddNew}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Primer Paciente
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
