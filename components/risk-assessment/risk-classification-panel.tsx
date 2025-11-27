"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, TrendingUp, Clock, ShieldAlert } from "lucide-react"
import type { RiskAssessment } from "@/lib/risk-classification"
import { getRiskColor } from "@/lib/risk-classification"

interface RiskClassificationPanelProps {
  assessment: RiskAssessment
  diagnosis: string
}

export function RiskClassificationPanel({ assessment, diagnosis }: RiskClassificationPanelProps) {
  const getRiskIcon = () => {
    switch (assessment.riskLevel) {
      case "Alto":
        return <ShieldAlert className="w-6 h-6 text-red-600" />
      case "Medio":
        return <AlertCircle className="w-6 h-6 text-yellow-600" />
      case "Bajo":
        return <TrendingUp className="w-6 h-6 text-green-600" />
    }
  }

  return (
    <div className="space-y-4">
      {/* Tarjeta Principal de Riesgo */}
      <Card className={`border-2 ${getRiskColor(assessment.riskLevel)}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getRiskIcon()}
              <div>
                <CardTitle>Clasificación de Riesgo de Complicación</CardTitle>
                <CardDescription>{diagnosis}</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold">{assessment.riskLevel}</p>
              <p className="text-sm text-muted-foreground">Score: {assessment.riskScore}/100</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Barra de riesgo */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Puntuación de Riesgo</span>
              <span className="text-sm font-bold">{assessment.riskScore}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  assessment.riskScore >= 70
                    ? "bg-red-600"
                    : assessment.riskScore >= 40
                      ? "bg-yellow-600"
                      : "bg-green-600"
                }`}
                style={{ width: `${assessment.riskScore}%` }}
              />
            </div>
          </div>

          {/* Urgencia */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Urgencia</p>
              <p className="font-bold text-lg">{assessment.urgency}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Seguimiento
              </p>
              <p className="font-bold text-lg">{assessment.followUpDays} días</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Factores de Riesgo */}
      {assessment.riskFactors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Factores de Riesgo Identificados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {assessment.riskFactors.map((factor, i) => (
                <li key={i} className="flex items-start gap-2 p-2 bg-red-50 rounded-lg">
                  <div className="w-2 h-2 bg-red-600 rounded-full mt-1.5 flex-shrink-0" />
                  <span className="text-sm text-red-800">{factor}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recomendaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recomendaciones por Riesgo</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {assessment.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 p-2 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />
                <span className="text-sm text-blue-800">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
