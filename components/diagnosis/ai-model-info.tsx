"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Database, TrendingUp } from "lucide-react"

export function AIModelInfo() {
  const modelSpecs = {
    name: "CNN-ORL-v2.1",
    type: "Convolutional Neural Network (CNN)",
    trainingDate: "2024-11-01",
    version: "2.1",
    dataset: "8,500+ imágenes médicas ORL",
    datasetDiversity: ["Otitis", "Sinusitis", "Laringitis", "Faringitis", "Adenoiditis", "Normal"],
    accuracy: 0.942,
    sensitivity: 0.928,
    specificity: 0.951,
    f1Score: 0.935,
    processingTime: 0.85,
    framework: "TensorFlow 2.14 + Keras",
    inputDimensions: "256x256 RGB",
    architecture: "ResNet50 + Custom Layers",
    lastUpdate: "2024-11-15",
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Información del Modelo IA</h2>
        <p className="text-muted-foreground">
          Documentación completa del modelo de machine learning utilizado en diagnósticos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Información General */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Especificaciones del Modelo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">NOMBRE</p>
                <p className="font-semibold text-foreground">{modelSpecs.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">TIPO</p>
                <p className="font-semibold text-foreground">{modelSpecs.type}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">VERSIÓN</p>
                <p className="font-semibold text-foreground">v{modelSpecs.version}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">FRAMEWORK</p>
                <p className="font-semibold text-foreground">{modelSpecs.framework}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Métricas de Desempeño */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Precisión
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{(modelSpecs.accuracy * 100).toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground mt-2">Accuracy General</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sensibilidad</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{(modelSpecs.sensitivity * 100).toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground mt-2">Recall / Verdaderos Positivos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Especificidad</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{(modelSpecs.specificity * 100).toFixed(1)}%</p>
            <p className="text-xs text-muted-foreground mt-2">Verdaderos Negativos</p>
          </CardContent>
        </Card>

        {/* Dataset */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Dataset de Entrenamiento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-foreground mb-2">{modelSpecs.dataset}</p>
              <div className="flex flex-wrap gap-2">
                {modelSpecs.datasetDiversity.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Especificaciones Técnicas */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Especificaciones Técnicas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">ARQUITECTURA</p>
                <p className="text-sm font-semibold">{modelSpecs.architecture}</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">ENTRADA</p>
                <p className="text-sm font-semibold">{modelSpecs.inputDimensions}</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">TIEMPO PROMEDIO</p>
                <p className="text-sm font-semibold">{modelSpecs.processingTime}s</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">F1-SCORE</p>
                <p className="text-sm font-semibold">{(modelSpecs.f1Score * 100).toFixed(1)}%</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">ÚLTIMA ACTUALIZACIÓN</p>
                <p className="text-sm font-semibold">{modelSpecs.lastUpdate}</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900">
                <p className="text-xs text-muted-foreground mb-1">FECHA ENTRENAMIENTO</p>
                <p className="text-sm font-semibold">{modelSpecs.trainingDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
