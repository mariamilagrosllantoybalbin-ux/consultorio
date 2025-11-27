"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Brain, BarChart3, CheckCircle2 } from "lucide-react"
import type { XAIExplanation } from "@/lib/xai-model"

interface XAIExplanationProps {
  explanation: XAIExplanation
  decisionPath: string[]
  diagnosis: string
}

export function XAIExplanationPanel({ explanation, decisionPath, diagnosis }: XAIExplanationProps) {
  return (
    <div className="space-y-4">
      {/* Tarjeta de Explicabilidad Principal */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Explicabilidad del Modelo IA (XAI)
          </CardTitle>
          <CardDescription>Razones y factores que influyeron en el diagnóstico sugerido</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Grad-CAM Heatmap */}
          <div>
            <p className="text-sm font-medium mb-3">Mapa de Calor (Grad-CAM)</p>
            <p className="text-xs text-gray-600 mb-2">
              Zonas rojo-amarillo indican áreas de mayor importancia para el diagnóstico
            </p>
            {explanation.gradCAMHeatmap && (
              <img
                src={explanation.gradCAMHeatmap || "/placeholder.svg"}
                alt="Grad-CAM Heatmap"
                className="w-full max-w-xs rounded-lg border"
              />
            )}
          </div>

          {/* Top 3 Síntomas Clave */}
          <div>
            <p className="text-sm font-medium mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Top 3 Síntomas Clave (LIME/SHAP)
            </p>
            <div className="space-y-2">
              {explanation.topSymptoms.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">
                        {i + 1}. {item.symptom}
                      </span>
                      <span className="text-xs font-bold text-blue-600">{(item.importance * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${item.importance * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Métricas del Modelo */}
          <div>
            <p className="text-sm font-medium mb-3">Métricas de Desempeño del Modelo</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-gray-600">Precisión</p>
                <p className="font-bold text-lg">{(explanation.trainingData.precisionTrain * 100).toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-600">Sensibilidad</p>
                <p className="font-bold text-lg">{(explanation.trainingData.sensitivityTrain * 100).toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-xs text-gray-600">Especificidad</p>
                <p className="font-bold text-lg">{(explanation.trainingData.specificityTrain * 100).toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-gray-600">F1-Score</p>
                <p className="font-bold text-lg">{(explanation.trainingData.f1Score * 100).toFixed(1)}%</p>
              </div>
            </div>
          </div>

          {/* Ruta de Decisión */}
          <div>
            <p className="text-sm font-medium mb-3">Ruta de Decisión del Modelo</p>
            <div className="space-y-2">
              {decisionPath.map((step, i) => (
                <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Información del Modelo */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700">
              <p className="font-medium">Modelo Híbrido ORL</p>
              <p className="text-xs mt-1">
                Combina análisis tabular (síntomas + triaje) con visión por computadora (imágenes cuando disponibles).
                Validado en {diagnosis} con {(explanation.trainingData.f1Score * 100).toFixed(0)}% F1-Score.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
