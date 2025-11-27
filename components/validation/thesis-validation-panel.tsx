"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, TrendingUp, FileText } from "lucide-react"

interface ValidationRecord {
  id: string
  patientId: string
  aiDiagnosis: string
  aiConfidence: number
  physicianDiagnosis: string
  concordance: boolean
  notes: string
  timestamp: string
}

export function ThesisValidationPanel() {
  const [validationRecords, setValidationRecords] = useState<ValidationRecord[]>([
    {
      id: "1",
      patientId: "P001",
      aiDiagnosis: "Otitis Media",
      aiConfidence: 0.92,
      physicianDiagnosis: "Otitis Media Aguda",
      concordance: true,
      notes: "Diagnóstico correcto con hallazgos claros",
      timestamp: "2024-11-15",
    },
    {
      id: "2",
      patientId: "P002",
      aiDiagnosis: "Sinusitis",
      aiConfidence: 0.88,
      physicianDiagnosis: "Sinusitis Aguda",
      concordance: true,
      notes: "IA precisa en identificación",
      timestamp: "2024-11-14",
    },
  ])

  const totalRecords = validationRecords.length
  const concordanceRecords = validationRecords.filter((r) => r.concordance).length
  const concordancePercentage = totalRecords > 0 ? (concordanceRecords / totalRecords) * 100 : 0

  const handleValidation = (id: string, isConcordant: boolean) => {
    setValidationRecords(
      validationRecords.map((record) => (record.id === id ? { ...record, concordance: isConcordant } : record)),
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Panel de Validación para Tesis</h2>
        <p className="text-muted-foreground">
          Sistema de validación de concordancia entre diagnósticos IA y médicos para investigación
        </p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">TOTAL VALIDACIONES</p>
            <p className="text-3xl font-bold text-primary">{totalRecords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">CONCORDANCIA IA-MÉDICO</p>
            <p className="text-3xl font-bold text-green-600">{concordancePercentage.toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">DIAGNÓSTICOS CORRECTOS</p>
            <p className="text-3xl font-bold text-green-600">{concordanceRecords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">DIAGNÓSTICOS INCORRECTOS</p>
            <p className="text-3xl font-bold text-red-600">{totalRecords - concordanceRecords}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de validaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Validaciones Registradas
          </CardTitle>
          <CardDescription>Comparación de diagnósticos IA vs. Médicos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Paciente</th>
                  <th className="text-left py-3 px-4 font-semibold">Diagnóstico IA</th>
                  <th className="text-left py-3 px-4 font-semibold">Confianza</th>
                  <th className="text-left py-3 px-4 font-semibold">Diagnóstico Médico</th>
                  <th className="text-left py-3 px-4 font-semibold">Concordancia</th>
                  <th className="text-left py-3 px-4 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {validationRecords.map((record) => (
                  <tr key={record.id} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{record.patientId}</td>
                    <td className="py-3 px-4">{record.aiDiagnosis}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{(record.aiConfidence * 100).toFixed(0)}%</Badge>
                    </td>
                    <td className="py-3 px-4">{record.physicianDiagnosis}</td>
                    <td className="py-3 px-4">
                      {record.concordance ? (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm">Sí</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-red-600">
                          <XCircle className="w-4 h-4" />
                          <span className="text-sm">No</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={record.concordance ? "default" : "outline"}
                          onClick={() => handleValidation(record.id, true)}
                        >
                          Validar
                        </Button>
                        <Button
                          size="sm"
                          variant={!record.concordance ? "destructive" : "outline"}
                          onClick={() => handleValidation(record.id, false)}
                        >
                          Rechazar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Informe de resultados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Informe de Resultados para Tesis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">Hipótesis Principal</p>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              El sistema de diagnóstico asistido por IA mejora significativamente la precisión y eficiencia en
              diagnósticos ORL
            </p>
          </div>

          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950">
            <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-2">Tasa de Concordancia Actual</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">{concordancePercentage.toFixed(1)}%</p>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              {concordanceRecords} de {totalRecords} diagnósticos validados
            </p>
          </div>

          <Button className="w-full bg-transparent" variant="outline">
            Exportar Informe PDF para Defensa de Tesis
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
