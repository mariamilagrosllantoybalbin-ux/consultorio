'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle2, Search } from 'lucide-react'

interface PatientValidationProps {
  onPatientFound: (patient: any) => void
  onNewPatient: () => void
}

export function PatientValidation({ onPatientFound, onNewPatient }: PatientValidationProps) {
  const [dni, setDni] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [patient, setPatient] = useState(null)

  const handleValidate = async () => {
    if (!dni.trim()) {
      setError('Por favor ingrese un DNI')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/patients/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al validar paciente')
        return
      }

      if (data.existe) {
        setPatient(data.paciente)
        onPatientFound(data)
      } else {
        setPatient(null)
        onNewPatient()
      }
    } catch (err) {
      setError('Error de conexión al servidor')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Validación de Paciente</CardTitle>
        <CardDescription>Ingrese el DNI del paciente para buscar su información</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Ej: 12345678A"
            value={dni}
            onChange={(e) => setDni(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && handleValidate()}
            disabled={loading}
            className="flex-1"
          />
          <Button
            onClick={handleValidate}
            disabled={loading}
            className="gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Buscando...' : 'Buscar'}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {patient && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <strong>Paciente encontrado:</strong> {patient.nombre} {patient.apellido}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
