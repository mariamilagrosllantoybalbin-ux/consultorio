"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { MessageSquare } from "lucide-react"

interface MedicalFeedbackFormProps {
  onSubmit: (feedback: MedicalFeedbackData) => void
  diagnosis: string
}

export interface MedicalFeedbackData {
  aiAccuracy: "correcto" | "parcial" | "incorrecto"
  clinicalRelevance: "alta" | "media" | "baja"
  feedbackText: string
  alternativeDiagnosis?: string
  followUpNotes: string
}

export function MedicalFeedbackForm({ onSubmit, diagnosis }: MedicalFeedbackFormProps) {
  const [feedback, setFeedback] = useState<MedicalFeedbackData>({
    aiAccuracy: "correcto",
    clinicalRelevance: "alta",
    feedbackText: "",
    alternativeDiagnosis: "",
    followUpNotes: "",
  })

  const handleSubmit = () => {
    if (feedback.feedbackText.trim().length === 0) {
      alert("Por favor ingresa retroalimentación")
      return
    }
    onSubmit(feedback)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Retroalimentación Médica
        </CardTitle>
        <CardDescription>Ayuda a mejorar el modelo de IA validando el diagnóstico</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Validación de Precisión */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">¿Qué tan preciso fue el diagnóstico de IA?</Label>
          <RadioGroup
            value={feedback.aiAccuracy}
            onValueChange={(v: any) => setFeedback({ ...feedback, aiAccuracy: v })}
          >
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="correcto" id="correcto" />
              <Label htmlFor="correcto" className="cursor-pointer font-normal">
                Correcto - Coincide totalmente con diagnóstico clínico
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="parcial" id="parcial" />
              <Label htmlFor="parcial" className="cursor-pointer font-normal">
                Parcial - Útil pero falta información clínica
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="incorrecto" id="incorrecto" />
              <Label htmlFor="incorrecto" className="cursor-pointer font-normal">
                Incorrecto - Diagnóstico no corresponde
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Relevancia Clínica */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Relevancia Clínica de las Recomendaciones</Label>
          <RadioGroup
            value={feedback.clinicalRelevance}
            onValueChange={(v: any) => setFeedback({ ...feedback, clinicalRelevance: v })}
          >
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="alta" id="alta" />
              <Label htmlFor="alta" className="cursor-pointer font-normal">
                Alta - Recomendaciones son clínicamente valiosas
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="media" id="media" />
              <Label htmlFor="media" className="cursor-pointer font-normal">
                Media - Algunas recomendaciones son relevantes
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="baja" id="baja" />
              <Label htmlFor="baja" className="cursor-pointer font-normal">
                Baja - Recomendaciones no son clínicamente útiles
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Comentarios Generales */}
        <div className="space-y-3">
          <Label htmlFor="feedback" className="text-base font-semibold">
            Observaciones Generales
          </Label>
          <Textarea
            id="feedback"
            placeholder="Proporciona retroalimentación detallada sobre el diagnóstico y recomendaciones..."
            value={feedback.feedbackText}
            onChange={(e) => setFeedback({ ...feedback, feedbackText: e.target.value })}
            className="min-h-32"
          />
        </div>

        {/* Diagnóstico Alternativo */}
        <div className="space-y-3">
          <Label htmlFor="alternative" className="text-base font-semibold">
            Diagnóstico Alternativo (si aplica)
          </Label>
          <input
            id="alternative"
            type="text"
            placeholder="Si consideras un diagnóstico diferente, indícalo aquí"
            value={feedback.alternativeDiagnosis || ""}
            onChange={(e) => setFeedback({ ...feedback, alternativeDiagnosis: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Notas de Seguimiento */}
        <div className="space-y-3">
          <Label htmlFor="followup" className="text-base font-semibold">
            Notas de Seguimiento del Paciente
          </Label>
          <Textarea
            id="followup"
            placeholder="Cambios clínicos, evolución, resultado del tratamiento, etc..."
            value={feedback.followUpNotes}
            onChange={(e) => setFeedback({ ...feedback, followUpNotes: e.target.value })}
            className="min-h-24"
          />
        </div>

        {/* Info Box */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          <p className="font-medium mb-2">¿Por qué es importante tu retroalimentación?</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Mejora la precisión del modelo en futuras versiones</li>
            <li>Valida la utilidad clínica del sistema IA</li>
            <li>Contribuye a la investigación y validación de tesis</li>
            <li>Ayuda a identificar casos límite y excepciones médicas</li>
          </ul>
        </div>

        <Button onClick={handleSubmit} className="w-full" size="lg">
          Enviar Retroalimentación
        </Button>
      </CardContent>
    </Card>
  )
}
