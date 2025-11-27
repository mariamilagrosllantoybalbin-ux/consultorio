'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { determinePriority, validateVitalSign, calculateBMI } from '@/lib/triage-utils'

interface VitalSignsFormProps {
  pacienteId: number
  asistenteId: number
  onTriageCreated: (data: any) => void
  onCancel: () => void
}

export function VitalSignsForm({ pacienteId, asistenteId, onTriageCreated, onCancel }: VitalSignsFormProps) {
  const [vitals, setVitals] = useState({
    temperatura: '',
    presionArterial: '120/80',
    frecuenciaCardiaca: '',
    frecuenciaRespiratoria: '',
    peso: '',
    altura: '',
    observaciones: '',
  })
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [loading, setLoading] = useState(false)
  const [priority, setPriority] = useState<any>(null)

  const handleInputChange = (field: string, value: string) => {
    setVitals(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {}

    if (!vitals.temperatura) newErrors.temperatura = 'Temperatura requerida'
    if (!vitals.frecuenciaCardiaca) newErrors.frecuenciaCardiaca = 'Frecuencia cardíaca requerida'
    if (!vitals.frecuenciaRespiratoria) newErrors.frecuenciaRespiratoria = 'Frecuencia respiratoria requerida'
    if (!vitals.peso) newErrors.peso = 'Peso requerido'
    if (!vitals.altura) newErrors.altura = 'Altura requerida'

    // Validate ranges
    if (vitals.temperatura && !validateVitalSign('temperatura', parseFloat(vitals.temperatura)).valid) {
      newErrors.temperatura = 'Temperatura fuera de rango'
    }
    if (vitals.frecuenciaCardiaca && !validateVitalSign('frecuenciaCardiaca', parseInt(vitals.frecuenciaCardiaca)).valid) {
      newErrors.frecuenciaCardiaca = 'Frecuencia cardíaca fuera de rango'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    const triagePriority = determinePriority({
      temperatura: parseFloat(vitals.temperatura),
      presionArterial: vitals.presionArterial,
      frecuenciaCardiaca: parseInt(vitals.frecuenciaCardiaca),
      frecuenciaRespiratoria: parseInt(vitals.frecuenciaRespiratoria),
      peso: parseFloat(vitals.peso),
      altura: parseFloat(vitals.altura),
    })

    setPriority(triagePriority)

    if (!triagePriority.signosNormales && triagePriority.alertas.length > 0) {
      // Show alert before submitting
      const confirmed = window.confirm(
        `Alertas detectadas:\n${triagePriority.alertas.join('\n')}\n\nPrioridad: ${triagePriority.nivel}\n\n¿Desea continuar?`
      )
      if (!confirmed) return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/triage/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pacienteId,
          asistenteId,
          ...vitals,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setErrors({ submit: data.error || 'Error al guardar triaje' })
        return
      }

      onTriageCreated(data)
    } catch (error) {
      setErrors({ submit: 'Error de conexión' })
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const bmi = vitals.peso && vitals.altura ? calculateBMI(parseFloat(vitals.peso), parseFloat(vitals.altura)) : null

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Registro de Triaje</CardTitle>
        <CardDescription>Ingrese los signos vitales del paciente</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {errors.submit && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{errors.submit}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Temperatura */}
          <div className="space-y-2">
            <Label htmlFor="temperatura">Temperatura (°C) *</Label>
            <Input
              id="temperatura"
              type="number"
              step="0.1"
              min="35"
              max="42"
              placeholder="37.5"
              value={vitals.temperatura}
              onChange={(e) => handleInputChange('temperatura', e.target.value)}
              className={errors.temperatura ? 'border-red-500' : ''}
            />
            {errors.temperatura && <p className="text-sm text-red-500">{errors.temperatura}</p>}
          </div>

          {/* Presión Arterial */}
          <div className="space-y-2">
            <Label htmlFor="presionArterial">Presión Arterial (mmHg) *</Label>
            <Input
              id="presionArterial"
              placeholder="120/80"
              value={vitals.presionArterial}
              onChange={(e) => handleInputChange('presionArterial', e.target.value)}
            />
          </div>

          {/* Frecuencia Cardíaca */}
          <div className="space-y-2">
            <Label htmlFor="frecuenciaCardiaca">Frecuencia Cardíaca (lpm) *</Label>
            <Input
              id="frecuenciaCardiaca"
              type="number"
              min="40"
              max="200"
              placeholder="70"
              value={vitals.frecuenciaCardiaca}
              onChange={(e) => handleInputChange('frecuenciaCardiaca', e.target.value)}
              className={errors.frecuenciaCardiaca ? 'border-red-500' : ''}
            />
            {errors.frecuenciaCardiaca && <p className="text-sm text-red-500">{errors.frecuenciaCardiaca}</p>}
          </div>

          {/* Frecuencia Respiratoria */}
          <div className="space-y-2">
            <Label htmlFor="frecuenciaRespiratoria">Frecuencia Respiratoria (rpm) *</Label>
            <Input
              id="frecuenciaRespiratoria"
              type="number"
              min="8"
              max="40"
              placeholder="16"
              value={vitals.frecuenciaRespiratoria}
              onChange={(e) => handleInputChange('frecuenciaRespiratoria', e.target.value)}
              className={errors.frecuenciaRespiratoria ? 'border-red-500' : ''}
            />
            {errors.frecuenciaRespiratoria && <p className="text-sm text-red-500">{errors.frecuenciaRespiratoria}</p>}
          </div>

          {/* Peso */}
          <div className="space-y-2">
            <Label htmlFor="peso">Peso (kg) *</Label>
            <Input
              id="peso"
              type="number"
              step="0.1"
              min="20"
              max="300"
              placeholder="70"
              value={vitals.peso}
              onChange={(e) => handleInputChange('peso', e.target.value)}
              className={errors.peso ? 'border-red-500' : ''}
            />
            {errors.peso && <p className="text-sm text-red-500">{errors.peso}</p>}
          </div>

          {/* Altura */}
          <div className="space-y-2">
            <Label htmlFor="altura">Altura (cm) *</Label>
            <Input
              id="altura"
              type="number"
              min="50"
              max="250"
              placeholder="170"
              value={vitals.altura}
              onChange={(e) => handleInputChange('altura', e.target.value)}
              className={errors.altura ? 'border-red-500' : ''}
            />
            {errors.altura && <p className="text-sm text-red-500">{errors.altura}</p>}
          </div>
        </div>

        {/* IMC Display */}
        {bmi && (
          <div className="bg-muted p-3 rounded-md">
            <p className="text-sm">
              <strong>IMC:</strong> {bmi.toFixed(1)} kg/m² 
              {bmi < 18.5 && ' (Bajo peso)'}
              {bmi >= 18.5 && bmi < 25 && ' (Peso normal)'}
              {bmi >= 25 && bmi < 30 && ' (Sobrepeso)'}
              {bmi >= 30 && ' (Obesidad)'}
            </p>
          </div>
        )}

        {/* Observaciones */}
        <div className="space-y-2">
          <Label htmlFor="observaciones">Observaciones</Label>
          <Textarea
            id="observaciones"
            placeholder="Observaciones adicionales del triaje..."
            value={vitals.observaciones}
            onChange={(e) => handleInputChange('observaciones', e.target.value)}
            className="min-h-24"
          />
        </div>

        {/* Priority Alert */}
        {priority && !priority.signosNormales && (
          <Alert className={priority.nivel === 'grave' ? 'border-red-500 bg-red-50' : 'border-yellow-500 bg-yellow-50'}>
            <AlertTriangle className={`h-4 w-4 ${priority.nivel === 'grave' ? 'text-red-600' : 'text-yellow-600'}`} />
            <div className={priority.nivel === 'grave' ? 'text-red-800' : 'text-yellow-800'}>
              <p className="font-semibold">Prioridad: {priority.nivel.toUpperCase()}</p>
              <ul className="text-sm mt-1">
                {priority.alertas.map((alerta, i) => (
                  <li key={i}>• {alerta}</li>
                ))}
              </ul>
            </div>
          </Alert>
        )}

        {/* Buttons */}
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Triaje'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
