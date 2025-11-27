'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Loader } from 'lucide-react'
import { VitalSignsForm } from '@/components/triage/vital-signs-form'

interface PatientFormProps {
  onSuccess?: () => void
}

export function PatientForm({ onSuccess }: PatientFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdPatientId, setCreatedPatientId] = useState<number | null>(null)
  const [showTriageForm, setShowTriageForm] = useState(false)
  const [formData, setFormData] = useState({
    dni: '',
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    edad: '',
    sexo: 'M',
    telefono: '',
    email: '',
    direccion: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/patients/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear paciente')
      }

      setCreatedPatientId(data.paciente_id)
      setShowTriageForm(true)
    } catch (err: any) {
      setError(err.message)
      console.error('[v0] Error creating patient:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleTriageCreated = () => {
    setFormData({
      dni: '',
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      edad: '',
      sexo: 'M',
      telefono: '',
      email: '',
      direccion: '',
    })
    setShowTriageForm(false)
    setCreatedPatientId(null)
    onSuccess?.()
  }

  if (showTriageForm && createdPatientId) {
    return (
      <VitalSignsForm
        pacienteId={createdPatientId}
        asistenteId={1}
        onTriageCreated={handleTriageCreated}
        onCancel={() => {
          setShowTriageForm(false)
          setCreatedPatientId(null)
        }}
      />
    )
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registrar Nuevo Paciente</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert className="mb-4 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">DNI *</label>
              <Input
                name="dni"
                value={formData.dni}
                onChange={handleChange}
                placeholder="12345678"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Edad</label>
              <Input
                type="number"
                name="edad"
                value={formData.edad}
                onChange={handleChange}
                placeholder="45"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre *</label>
              <Input
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Juan"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Apellido Paterno *</label>
              <Input
                name="apellido_paterno"
                value={formData.apellido_paterno}
                onChange={handleChange}
                placeholder="Pérez"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Apellido Materno</label>
              <Input
                name="apellido_materno"
                value={formData.apellido_materno}
                onChange={handleChange}
                placeholder="García"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sexo</label>
              <select
                name="sexo"
                value={formData.sexo}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg bg-background"
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Teléfono</label>
              <Input
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="+51 976543210"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="paciente@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Dirección</label>
            <Input
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Calle Principal 123"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Registrando...
              </>
            ) : (
              'Registrar Paciente'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
