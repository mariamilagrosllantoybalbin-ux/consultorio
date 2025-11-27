"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, FileImage, Brain, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface AnalysisResult {
  diagnosis: string
  confidence: number
  recommendations: string[]
  severity: "low" | "medium" | "high"
}

export function ImageUpload() {
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const simulateAnalysis = () => {
    setIsAnalyzing(true)
    setProgress(0)

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsAnalyzing(false)
          setResult({
            diagnosis: "Otitis Media Aguda",
            confidence: 92.5,
            recommendations: [
              "Prescribir antibióticos (Amoxicilina 500mg)",
              "Control en 7 días",
              "Analgésicos para el dolor",
            ],
            severity: "medium",
          })
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 200)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find((file) => file.type.startsWith("image/"))

    if (imageFile) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string)
        simulateAnalysis()
      }
      reader.readAsDataURL(imageFile)
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string)
        simulateAnalysis()
      }
      reader.readAsDataURL(file)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-secondary"
      case "medium":
        return "bg-yellow-500"
      case "high":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  return (
    <div className="space-y-6">
      {!uploadedImage ? (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <FileImage className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Subir Imagen Médica</h3>
          <p className="text-muted-foreground mb-4">Arrastra y suelta una imagen o haz clic para seleccionar</p>
          <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" id="file-upload" />
          <Button asChild>
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="w-4 h-4 mr-2" />
              Seleccionar Imagen
            </label>
          </Button>
          <p className="text-xs text-muted-foreground mt-2">Formatos soportados: JPG, PNG, DICOM</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Imagen subida */}
          <div className="space-y-4">
            <h3 className="font-semibold">Imagen Analizada</h3>
            <div className="border rounded-lg overflow-hidden">
              <img src={uploadedImage || "/placeholder.svg"} alt="Imagen médica" className="w-full h-64 object-cover" />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setUploadedImage(null)
                setResult(null)
                setProgress(0)
              }}
              className="w-full"
            >
              Subir Nueva Imagen
            </Button>
          </div>

          {/* Resultados del análisis */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Análisis con IA
            </h3>

            {isAnalyzing ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 animate-pulse text-primary" />
                  <span className="text-sm">Analizando imagen...</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground">Procesando con modelo de deep learning</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary" />
                  <span className="font-medium">Análisis Completado</span>
                </div>

                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{result.diagnosis}</h4>
                    <Badge className={getSeverityColor(result.severity)}>
                      {result.severity === "low" && "Leve"}
                      {result.severity === "medium" && "Moderado"}
                      {result.severity === "high" && "Severo"}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Confianza:</span>
                    <span className="font-semibold text-secondary">{result.confidence}%</span>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Recomendaciones:</h5>
                    <ul className="space-y-1">
                      {result.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Button className="w-full">
                  <FileImage className="w-4 h-4 mr-2" />
                  Generar Reporte
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
