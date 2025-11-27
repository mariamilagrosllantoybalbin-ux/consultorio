"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Calendar, FileText } from "lucide-react"

interface PatientRecordsProps {
  role: "medico" | "asistente" | "admin"
}

export function PatientRecords({ role }: PatientRecordsProps) {
  const patients = [
    {
      id: "PAC-2025-001",
      name: "Juan García López",
      age: 45,
      diagnosis: "Otitis Media",
      lastVisit: "2025-01-05",
      status: "Activo",
    },
    {
      id: "PAC-2025-002",
      name: "María López García",
      age: 32,
      diagnosis: "Sinusitis Crónica",
      lastVisit: "2025-01-04",
      status: "Seguimiento",
    },
    {
      id: "PAC-2025-003",
      name: "Carlos Rodríguez Martín",
      age: 58,
      diagnosis: "Pérdida Auditiva",
      lastVisit: "2025-01-03",
      status: "Derivado",
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Registros de Pacientes</h1>
        <p className="text-gray-600 dark:text-gray-400">Historial completo y seguro de pacientes</p>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input placeholder="Buscar paciente por nombre o ID..." className="pl-10" />
            </div>
            {role === "medico" && (
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Paciente
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Patient List */}
      <div className="space-y-3">
        {patients.map((patient) => (
          <Card key={patient.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                      <span className="font-bold text-blue-600">{patient.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{patient.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {patient.id} • {patient.age} años
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{patient.diagnosis}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{patient.lastVisit}</span>
                  </div>
                </div>

                <div className="ml-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      patient.status === "Activo"
                        ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400"
                        : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400"
                    }`}
                  >
                    {patient.status}
                  </span>
                </div>

                {role === "medico" && (
                  <Button variant="outline" size="sm" className="ml-4 bg-transparent">
                    <FileText className="w-4 h-4 mr-2" />
                    Ver Detalles
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
