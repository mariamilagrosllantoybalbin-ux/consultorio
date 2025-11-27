'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Brain, CheckCircle2, Loader } from 'lucide-react'

interface MLDiagnosisPanelProps {
  pacienteId: number
  medicoId: number
  onDiagnosisConfirmed: (diagnosis: any) => void
}

export function MLDiagnosisPanel({ pacienteId, medicoId, onDiagnosisConfirmed }: MLDiagnosisPanelProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [diagnosis, setDiagnosis] = useState<any>(null)
  const [notasMedico, setNotasMedico] = useState('')
  const [tratamiento, setTratamiento] = useState('')
  const [confirming, setConfirming] = useState(false)

  const handleGenerateDiagnosis = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/diagnosis/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pacienteId, medicoId }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al generar diagnóstico')
        return
      }

      setDiagnosis(data.diagnosticoSugerido)
      setTratamiento(data.diagnosticoSugerido.recomendaciones.join('\n'))
    } catch (err) {
      setError('Error de conexión')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmDiagnosis = async () => {
    if (!diagnosis) return

    setConfirming(true)

    try {
      const response = await fetch('/api/diagnosis/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pacienteId,
          medicoId,
          diagnosticoPrincipal: diagnosis.diagnosisPrincipal,
          diagnosticosAlternativos: diagnosis.diagnosticosAlternativos,
          confianzaIA: diagnosis.confidencia,
          notasMedico,
          tratamientoRecomendado: tratamiento,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al confirmar diagnóstico')
        return
      }

      onDiagnosisConfirmed(data.diagnostico)
    } catch (err) {
      setError('Error de conexión')
      console.error(err)
    } finally {
      setConfirming(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!diagnosis ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Generador de Diagnóstico con IA
            </CardTitle>
            <CardDescription>
              El sistema analizará los síntomas, alergias y triaje del paciente para sugerir un diagnóstico
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleGenerateDiagnosis} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Analizando...
                </>
              ) : (
                'Generar Diagnóstico Sugerido'
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                Diagnóstico Sugerido
              </CardTitle>
              <Badge variant="outline" className="text-lg">
                {diagnosis.confidencia}% confianza
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Confidence Bar */}
            <div className="space-y-2">
              <Label>Nivel de Confianza</Label>
              <Progress value={diagnosis.confidencia} className="h-2" />
              <p className="text-sm text-muted-foreground">{diagnosis.confidencia}% de confianza</p>
            </div>

            {/* Main Diagnosis */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-muted-foreground">Diagnóstico Principal</p>
              <p className="text-2xl font-bold text-green-700">{diagnosis.diagnosisPrincipal}</p>
            </div>

            {/* Explanation */}
            <div>
              <Label className="text-base">Explicación</Label>
              <p className="text-sm text-muted-foreground mt-1">{diagnosis.explicacion}</p>
            </div>

            {/* Alternative Diagnoses */}
            {diagnosis.diagnosticosAlternativos.length > 0 && (
              <div>
                <Label>Diagnósticos Alternativos</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {diagnosis.diagnosticosAlternativos.map((alt: string, i: number) => (
                    <Badge key={i} variant="secondary">{alt}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Medical Notes */}
            <div className="space-y-2">
              <Label htmlFor="notasMedico">Notas Médicas (Opcional)</Label>
              <Textarea
                id="notasMedico"
                placeholder="Agregue observaciones o notas adicionales..."
                value={notasMedico}
                onChange={(e) => setNotasMedico(e.target.value)}
                className="min-h-24"
              />
            </div>

            {/* Treatment Recommendations */}
            <div className="space-y-2">
              <Label htmlFor="tratamiento">Tratamiento Recomendado</Label>
              <Textarea
                id="tratamiento"
                placeholder="Recomendaciones de tratamiento..."
                value={tratamiento}
                onChange={(e) => setTratamiento(e.target.value)}
                className="min-h-24"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setDiagnosis(null)}
                disabled={confirming}
              >
                Generar de Nuevo
              </Button>
              <Button
                onClick={handleConfirmDiagnosis}
                disabled={confirming}
              >
                {confirming ? 'Guardando...' : 'Confirmar Diagnóstico'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
