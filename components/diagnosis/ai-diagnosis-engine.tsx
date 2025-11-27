"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, Brain, TrendingUp, AlertCircle, CheckCircle } from "lucide-react"

interface DiagnosisResult {
  id: string
  condition: string
  confidence: number
  processing_time: number
  severity: "leve" | "moderado" | "grave"
  recommendations: string[]
  timestamp: string
}

interface Symptom {
  name: string
  description: string
}

const symptoms: Symptom[] = [
  { name: "Dolor de Oído", description: "Dolor en la oreja externa, media o interna." },
  { name: "Fiebre", description: "Temperatura corporal elevada." },
  { name: "Congestión Nasal", description: "Obstrucción o inflamación en la nariz." },
  // ... other symptoms
]

export function AIDiagnosisEngine() {
  const [file, setFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState<DiagnosisResult | null>(null)
  const [pastDiagnosis, setPastDiagnosis] = useState<DiagnosisResult[]>([])
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])

  // Simulación de modelo IA CNN entrenado
  const simulateAIAnalysis = (): DiagnosisResult => {
    const conditions = [
      { name: "Otitis Media", confidence: 0.92, severity: "moderado" },
      { name: "Sinusitis Aguda", confidence: 0.88, severity: "moderado" },
      { name: "Laringitis", confidence: 0.85, severity: "leve" },
      { name: "Faringitis Bacteriana", confidence: 0.9, severity: "grave" },
      { name: "Normal", confidence: 0.95, severity: "leve" },
    ]
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)]

    return {
      id: Date.now().toString(),
      condition: randomCondition.name,
      confidence: randomCondition.confidence,
      processing_time: Math.random() * 2 + 0.5,
      severity: randomCondition.severity,
      recommendations: [
        "Realizar seguimiento en 7-10 días",
        "Prescribir antibióticos si es necesario",
        "Referir a especialista si persiste",
      ],
      timestamp: new Date().toISOString(),
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0])
    }
  }

  const handleAnalyze = async () => {
    if (!file) return

    setIsAnalyzing(true)
    // Simulación de procesamiento
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const diagnosis = simulateAIAnalysis()
    setResults(diagnosis)
    setPastDiagnosis([diagnosis, ...pastDiagnosis.slice(0, 4)])
    setIsAnalyzing(false)
    setFile(null)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "leve":
        return "text-blue-600 bg-blue-50 dark:bg-blue-950"
      case "moderado":
        return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950"
      case "grave":
        return "text-red-600 bg-red-50 dark:bg-red-950"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case "leve":
        return "Leve"
      case "moderado":
        return "Moderado"
      case "grave":
        return "Grave"
      default:
        return "Normal"
    }
  }

  const handleSymptomSelect = (symptom: string) => {
    setSelectedSymptoms((prev) => [...prev, symptom])
  }

  const handleSymptomRemove = (symptom: string) => {
    setSelectedSymptoms((prev) => prev.filter((s) => s !== symptom))
  }

  return (
    <div className="space-y-6">
      {/* Título y descripción */}
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Diagnóstico Asistido por IA</h2>
        <p className="text-muted-foreground">Análisis inteligente de imágenes médicas ORL con modelo CNN entrenado</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel de análisis */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Cargar Imagen para Análisis
              </CardTitle>
              <CardDescription>Soporta JPEG, PNG, DICOM (fibroscopía, radiografías, audiometría)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Drag & Drop */}
              <div
                className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition"
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium text-foreground">Arrastra la imagen aquí o haz clic</p>
                <p className="text-sm text-muted-foreground">Máximo 10MB</p>
                <input id="file-input" type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              </div>

              {/* Archivo seleccionado */}
              {file && (
                <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg flex items-center justify-between">
                  <span className="text-sm text-blue-700 dark:text-blue-400">{file.name}</span>
                  <Button size="sm" variant="outline" onClick={() => setFile(null)}>
                    Cambiar
                  </Button>
                </div>
              )}

              {/* Selección de síntomas */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-foreground">Selecciona tus síntomas</h3>
                <ul className="grid grid-cols-2 gap-4">
                  {symptoms.map((symptom) => (
                    <li
                      key={symptom.name}
                      className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 flex items-center gap-2"
                    >
                      <span
                        className={`text-xl font-bold ${
                          selectedSymptoms.includes(symptom.name) ? "text-primary" : "text-muted-foreground"
                        }`}
                        onClick={() => handleSymptomSelect(symptom.name)}
                      >
                        {selectedSymptoms.includes(symptom.name) ? "✓" : "✗"}
                      </span>
                      <p className="text-sm text-foreground">{symptom.name}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <Button onClick={handleAnalyze} disabled={!file || isAnalyzing} className="w-full">
                {isAnalyzing ? "Analizando..." : "Iniciar Análisis"}
              </Button>
            </CardContent>
          </Card>

          {/* Resultados */}
          {results && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Resultado del Análisis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900">
                    <p className="text-xs text-muted-foreground mb-1">DIAGNÓSTICO</p>
                    <p className="text-xl font-bold text-foreground">{results.condition}</p>
                  </div>
                  <div className={`p-4 rounded-lg ${getSeverityColor(results.severity)}`}>
                    <p className="text-xs font-semibold mb-1">SEVERIDAD</p>
                    <p className="text-lg font-bold">{getSeverityLabel(results.severity)}</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground mb-2">CONFIANZA DEL MODELO</p>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                          style={{ width: `${results.confidence * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="font-bold text-primary">{(results.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900">
                  <p className="text-xs text-muted-foreground mb-2">TIEMPO DE PROCESAMIENTO</p>
                  <p className="text-sm font-semibold">{results.processing_time.toFixed(2)}s (CNN optimizado)</p>
                </div>

                <div className="p-4 rounded-lg border border-border">
                  <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Recomendaciones
                  </p>
                  <ul className="space-y-2">
                    {results.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-foreground flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    Este diagnóstico es asistido. El médico debe validar el resultado antes de proceder con el
                    tratamiento.
                  </p>
                </div>

                <Button className="w-full bg-transparent" variant="outline">
                  Guardar en Historial del Paciente
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Panel de métricas del modelo */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Métricas del Modelo IA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground">Precisión (Accuracy)</p>
                <p className="text-2xl font-bold text-primary">94.2%</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground">Sensibilidad (Recall)</p>
                <p className="text-2xl font-bold text-primary">92.8%</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground">Especificidad</p>
                <p className="text-2xl font-bold text-primary">95.1%</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground">Casos Analizados</p>
                <p className="text-2xl font-bold text-primary">1,247</p>
              </div>
            </CardContent>
          </Card>

          {/* Últimos diagnósticos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Últimos Análisis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pastDiagnosis.map((diag) => (
                  <div key={diag.id} className="p-2 rounded bg-slate-50 dark:bg-slate-900 text-xs">
                    <p className="font-semibold text-foreground">{diag.condition}</p>
                    <p className="text-muted-foreground">
                      {(diag.confidence * 100).toFixed(0)}% • {diag.severity}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
