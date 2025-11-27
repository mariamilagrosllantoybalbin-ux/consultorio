"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, Brain, CheckCircle, BarChart3 } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface DiagnosisModuleProps {
  role: "medico" | "asistente" | "admin"
}

export function DiagnosisModule({ role }: DiagnosisModuleProps) {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [diagnosisResult, setDiagnosisResult] = useState<any>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [patientId, setPatientId] = useState("")
  const [age, setAge] = useState("")
  const [gender, setGender] = useState("")
  const [symptoms, setSymptoms] = useState("")

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedImage(file)
    }
  }

  const simulateAnalysis = async () => {
    setIsAnalyzing(true)
    setAnalysisProgress(0)

    // Simulate analysis progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200))
      setAnalysisProgress(i)
    }

    // Mock diagnosis result
    setDiagnosisResult({
      primary: "Otitis Media",
      confidence: 92,
      severity: "Moderada",
      findings: [
        { finding: "Inflamación timpánica", confidence: 95 },
        { finding: "Efusión de líquido", confidence: 88 },
        { finding: "Engrosamiento mucoso", confidence: 85 },
      ],
      recommendations: [
        "Evaluación otoscópica directa confirmada",
        "Considerar antibióticos según protocolo",
        "Seguimiento a 7 días",
      ],
      mlExplanation:
        "El modelo identificó patrones de inflamación consistentes con otitis media. La presencia de efusión y cambios en la reflectancia aumenta la certeza del diagnóstico.",
    })

    setIsAnalyzing(false)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Módulo de Diagnóstico Asistido</h1>
        <p className="text-gray-600 dark:text-gray-400">Análisis de imágenes médicas con Machine Learning</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Análisis de Imagen</CardTitle>
            <CardDescription>Sube una imagen endoscópica, radiografía o audiometría para análisis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="font-medium text-gray-900 dark:text-white mb-1">Arrastra tu imagen aquí</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">o selecciona un archivo</p>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="file-upload" />
              <label htmlFor="file-upload" className="inline-block">
                <Button as="span" variant="outline">
                  Seleccionar Archivo
                </Button>
              </label>
            </div>

            {uploadedImage && (
              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-green-700 dark:text-green-400">{uploadedImage.name}</span>
              </div>
            )}

            {/* Analysis Progress */}
            {isAnalyzing && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-blue-600 animate-pulse" />
                    <span className="text-sm font-medium">Analizando imagen con IA...</span>
                  </div>
                  <span className="text-sm text-gray-600">{analysisProgress}%</span>
                </div>
                <Progress value={analysisProgress} className="h-2" />
              </div>
            )}

            {/* Action Button */}
            <Button
              onClick={simulateAnalysis}
              disabled={!uploadedImage || isAnalyzing}
              className="w-full py-6 text-base"
            >
              {isAnalyzing ? "Analizando..." : "Iniciar Análisis con IA"}
            </Button>
          </CardContent>
        </Card>

        {/* Patient Info */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Paciente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">ID Paciente</label>
              <Input
                placeholder="PAC-2025-001"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Edad</label>
              <Input
                placeholder="35"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sexo</label>
              <Input placeholder="M/F" value={gender} onChange={(e) => setGender(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Síntomas</label>
              <Input
                placeholder="Dolor de oído, pérdida auditiva"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Diagnosis Results */}
      {diagnosisResult && (
        <div className="space-y-4">
          {/* Primary Diagnosis */}
          <Card className="border-l-4 border-l-blue-600">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Diagnóstico Principal
                </CardTitle>
                <span className="text-2xl font-bold text-blue-600">{diagnosisResult.confidence}%</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{diagnosisResult.primary}</p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">Confianza del modelo</span>
                <Progress value={diagnosisResult.confidence} className="w-24" />
              </div>
              <div className="inline-block px-3 py-1 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 rounded-full text-sm font-medium">
                Severidad: {diagnosisResult.severity}
              </div>
            </CardContent>
          </Card>

          {/* Findings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Hallazgos Detectados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {diagnosisResult.findings.map((finding: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="font-medium text-gray-900 dark:text-white">{finding.finding}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={finding.confidence} className="w-20" />
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {finding.confidence}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* ML Explanation */}
          <Card className="border-l-4 border-l-purple-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Explicabilidad del Modelo IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">{diagnosisResult.mlExplanation}</p>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Recomendaciones Médicas</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {diagnosisResult.recommendations.map((rec: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Generate Report Button */}
          <Button className="w-full py-6 text-base">Generar Reporte Profesional</Button>
        </div>
      )}
    </div>
  )
}
