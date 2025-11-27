"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Info, Brain } from "lucide-react"
import type { DiagnosisResult } from "@/lib/medical-logic"
import { sintomasTexto } from "@/lib/medical-logic"

interface ClinicalDiagnosisResultProps {
  result: DiagnosisResult
}

export function ClinicalDiagnosisResult({ result }: ClinicalDiagnosisResultProps) {
  const getSeveridadColor = (severidad: string) => {
    switch (severidad) {
      case "Leve":
        return "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400"
      case "Moderada":
        return "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400"
      case "Severa":
        return "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400"
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
    }
  }

  return (
    <div className="space-y-4">
      {/* Diagnóstico Principal */}
      <Card className="border-l-4 border-l-blue-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <CardTitle>Diagnóstico Propuesto</CardTitle>
            </div>
            <Badge className={getSeveridadColor(result.severidad)}>Severidad: {result.severidad}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">{result.diagnosticoPrincipal}</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Probabilidad de diagnóstico:</span>
              <span className="text-xl font-bold text-blue-600">{result.probabilidad}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Síntomas Detectados */}
      {result.sintomasDetectados.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5" />
              Síntomas Clave Detectados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.sintomasDetectados.map((sintoma) => (
                <Badge key={sintoma} className="bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {sintomasTexto[sintoma] || sintoma}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Síntomas Complementarios */}
      {result.sintomasComplementarios.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Síntomas Complementarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.sintomasComplementarios.map((sintoma) => (
                <Badge key={sintoma} className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                  {sintomasTexto[sintoma] || sintoma}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Explicación Lógica */}
      <Card className="border-l-4 border-l-purple-600">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Razonamiento Clínico
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{result.explicacionLogica}</p>
        </CardContent>
      </Card>

      {/* Recomendaciones */}
      <Card>
        <CardHeader>
          <CardTitle>Recomendaciones Médicas</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.recomendaciones.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 dark:text-gray-300">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Necesita Imagen */}
      {result.necesitaImagen && (
        <Alert className="border-amber-600 bg-amber-50 dark:bg-amber-950">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-700 dark:text-amber-300 ml-2">
            Se recomienda obtener estudios de imagen (Radiografía, TC, RM) para confirmar el diagnóstico.
          </AlertDescription>
        </Alert>
      )}

      {/* Descargo de Responsabilidad */}
      <Alert className="border-blue-600 bg-blue-50 dark:bg-blue-950">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-700 dark:text-blue-300 ml-2">
          Este sistema propone diagnósticos basados en lógica clínica y debe ser validado por un médico especialista
          ORL. No reemplaza la evaluación clínica directa.
        </AlertDescription>
      </Alert>
    </div>
  )
}
