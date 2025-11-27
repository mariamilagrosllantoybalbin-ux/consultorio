'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Search, User, Activity, Edit2 } from 'lucide-react'
import { PatientEditForm } from './patient-edit-form'

interface Patient {
  id_paciente: number
  dni: string
  nombre: string
  apellido_paterno: string
  apellido_materno?: string
  edad?: number
  sexo?: string
  telefono?: string
  email?: string
  direccion?: string
  fecha_registro?: string
}

interface Triage {
  id_triage: number
  presion_arterial: string
  temperatura: number
  frecuencia_cardiaca: number
  frecuencia_respiratoria?: number
  peso?: number
  altura?: number
  saturacion_oxigeno?: number
  observaciones?: string
  fecha_triage: string
}

interface PatientSearchViewProps {
  patients: Patient[]
  loading: boolean
}

export function PatientSearchView({ patients, loading }: PatientSearchViewProps) {
  const [searchDNI, setSearchDNI] = useState('')
  const [searchError, setSearchError] = useState('')
  const [foundPatient, setFoundPatient] = useState<Patient | null>(null)
  const [triage, setTriage] = useState<Triage | null>(null)
  const [triageLoading, setTriageLoading] = useState(false)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setSearchError('')
    setFoundPatient(null)
    setTriage(null)

    if (!searchDNI.trim()) {
      setSearchError('Ingresa un DNI para buscar')
      return
    }

    try {
      const response = await fetch('/api/patients/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni: searchDNI }),
      })

      const data = await response.json()

      if (!response.ok) {
        setSearchError(data.error || 'Paciente no encontrado')
        return
      }

      setFoundPatient(data.paciente)
      
      await fetchTriageData(data.paciente.id_paciente)
    } catch (error) {
      setSearchError('Error al buscar paciente')
      console.error('[v0] Search error:', error)
    }
  }

  const fetchTriageData = async (pacienteId: number) => {
    setTriageLoading(true)
    try {
      const response = await fetch('/api/triage/get-latest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pacienteId }),
      })

      const data = await response.json()

      if (response.ok && data.triage) {
        setTriage(data.triage)
      }
    } catch (error) {
      console.error('[v0] Error fetching triage:', error)
    } finally {
      setTriageLoading(false)
    }
  }

  const handleEditSuccess = () => {
    setEditingPatient(null)
    handleSearch({} as any)
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Buscar Paciente por DNI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              value={searchDNI}
              onChange={(e) => setSearchDNI(e.target.value)}
              placeholder="Ingresa el DNI del paciente"
              className="flex-1"
            />
            <Button type="submit">Buscar</Button>
          </form>

          {searchError && (
            <Alert className="mt-4 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">{searchError}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Edit Form */}
      {editingPatient && (
        <PatientEditForm
          paciente={editingPatient}
          onSuccess={handleEditSuccess}
          onCancel={() => setEditingPatient(null)}
        />
      )}

      {/* Found Patient Details */}
      {foundPatient && !editingPatient && (
        <div className="space-y-4">
          <Card className="border-green-200 bg-green-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-green-900">
                <User className="w-5 h-5" />
                Información del Paciente
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingPatient(foundPatient)}
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Editar
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">DNI</p>
                  <p className="font-semibold text-lg">{foundPatient.dni}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Edad</p>
                  <p className="font-semibold text-lg">{foundPatient.edad || 'No especificado'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nombre</p>
                  <p className="font-semibold">{foundPatient.nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Apellidos</p>
                  <p className="font-semibold">
                    {foundPatient.apellido_paterno} {foundPatient.apellido_materno || ''}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Sexo</p>
                  <p className="font-semibold">{foundPatient.sexo === 'M' ? 'Masculino' : 'Femenino'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  <p className="font-semibold">{foundPatient.telefono || 'No especificado'}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold">{foundPatient.email || 'No especificado'}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Dirección</p>
                <p className="font-semibold">{foundPatient.direccion || 'No especificado'}</p>
              </div>
            </CardContent>
          </Card>

          {triage && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Activity className="w-5 h-5" />
                  Datos del Triaje (Signos Vitales)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">
                  Última evaluación: {new Date(triage.fecha_triage).toLocaleString('es-ES')}
                </p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-white p-3 rounded-lg">
                    <p className="text-xs text-gray-600">Temperatura</p>
                    <p className="font-semibold text-lg">{triage.temperatura}°C</p>
                  </div>

                  <div className="bg-white p-3 rounded-lg">
                    <p className="text-xs text-gray-600">Presión Arterial</p>
                    <p className="font-semibold text-lg">{triage.presion_arterial} mmHg</p>
                  </div>

                  <div className="bg-white p-3 rounded-lg">
                    <p className="text-xs text-gray-600">Frecuencia Cardíaca</p>
                    <p className="font-semibold text-lg">{triage.frecuencia_cardiaca} lpm</p>
                  </div>

                  {triage.frecuencia_respiratoria && (
                    <div className="bg-white p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Frecuencia Respiratoria</p>
                      <p className="font-semibold text-lg">{triage.frecuencia_respiratoria} rpm</p>
                    </div>
                  )}

                  {triage.saturacion_oxigeno && (
                    <div className="bg-white p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Saturación O₂</p>
                      <p className="font-semibold text-lg">{triage.saturacion_oxigeno}%</p>
                    </div>
                  )}

                  {triage.peso && triage.altura && (
                    <div className="bg-white p-3 rounded-lg">
                      <p className="text-xs text-gray-600">Peso/Altura</p>
                      <p className="font-semibold text-lg">{triage.peso} kg / {triage.altura} cm</p>
                    </div>
                  )}
                </div>

                {triage.observaciones && (
                  <div className="bg-white p-3 rounded-lg">
                    <p className="text-xs text-gray-600">Observaciones</p>
                    <p className="text-sm">{triage.observaciones}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {!triageLoading && !triage && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="pt-6">
                <p className="text-sm text-yellow-800">No hay datos de triaje registrados para este paciente</p>
              </CardContent>
            </Card>
          )}

          <Button className="w-full" variant="default">
            Crear Diagnóstico para este Paciente
          </Button>
        </div>
      )}

      {/* All Patients List */}
      {!foundPatient && patients.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Últimos Pacientes Registrados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {patients.slice(0, 5).map((patient) => (
                <div
                  key={patient.id_paciente}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex-1">
                    <p className="font-semibold">
                      {patient.nombre} {patient.apellido_paterno}
                    </p>
                    <p className="text-sm text-gray-600">DNI: {patient.dni}</p>
                  </div>
                  <Button variant="ghost" size="sm">
                    Ver Detalles
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && patients.length === 0 && !foundPatient && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">No hay pacientes registrados aún</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
