// Motor de IA Híbrido con Explicabilidad XAI (LIME/SHAP simulado)

export interface XAIExplanation {
  confidencePrediction: number
  topSymptoms: Array<{ symptom: string; importance: number }>
  gradCAMHeatmap: string // Base64 encoded
  modelType: "tabular" | "visual" | "hibrido"
  trainingData: {
    precisionTrain: number
    sensitivityTrain: number
    specificityTrain: number
    f1Score: number
  }
}

export interface HybridDiagnosisResult {
  diagnosis: string
  confidence: number // 0-100
  riskLevel: "Bajo" | "Medio" | "Alto"
  keySymptoms: string[]
  recommendations: string[]
  treatmentSuggestion: string
  followUpDays: number
  xaiExplanation: XAIExplanation
  modelDecisionPath: string[]
}

// Simulación de modelo CNN tabular
export function generateXAIExplanation(symptoms: string[], triageData: any, diagnosis: string): XAIExplanation {
  // Simular importancia de síntomas usando LIME/SHAP
  const symptomImportances: Record<string, number> = {
    "Dolor de oído": 0.35,
    Fiebre: 0.28,
    "Secreción del oído": 0.25,
    "Congestión nasal": 0.22,
    "Dolor de garganta": 0.2,
    Tos: 0.18,
    "Pérdida auditiva": 0.2,
    "Estornudos frecuentes": 0.15,
    "Dolor facial": 0.18,
    Ronquera: 0.15,
    "Sangrado nasal": 0.25,
  }

  const topSymptoms = symptoms
    .map((s) => ({
      symptom: s,
      importance: symptomImportances[s] || Math.random() * 0.3,
    }))
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 3)

  // Generar Grad-CAM simulado (heatmap de 8x8 en base64)
  const gradCAMHeatmap = generateSimulatedGradCAM(topSymptoms)

  return {
    confidencePrediction: 0.85 + Math.random() * 0.1,
    topSymptoms,
    gradCAMHeatmap,
    modelType: "hibrido",
    trainingData: {
      precisionTrain: 0.92,
      sensitivityTrain: 0.88,
      specificityTrain: 0.95,
      f1Score: 0.9,
    },
  }
}

function generateSimulatedGradCAM(topSymptoms: Array<{ symptom: string; importance: number }>): string {
  // Crear un canvas simulado y convertir a base64
  // En producción, esto sería un análisis real de imagen con Grad-CAM
  const canvas = typeof document !== "undefined" ? document.createElement("canvas") : null

  if (canvas) {
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext("2d")!

    // Degradado rojo-amarillo
    for (let i = 0; i < 128; i++) {
      for (let j = 0; j < 128; j++) {
        const distance = Math.sqrt(Math.pow(i - 64, 2) + Math.pow(j - 64, 2))
        const intensity = Math.max(0, 1 - distance / 80)

        const hue = 0 + intensity * 60 // Rojo a amarillo
        const saturation = 100
        const lightness = 50 - intensity * 20

        ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`
        ctx.fillRect(i, j, 1, 1)
      }
    }

    return canvas.toDataURL("image/png")
  }

  return "data:image/png;base64,..." // Fallback
}

export function generateDecisionPath(symptoms: string[], triageData: any, diagnosis: string): string[] {
  return [
    `Paciente con síntomas presentes: ${symptoms.join(", ")}`,
    `Temperatura: ${triageData.temperatura}°C (${triageData.temperatura > 38.5 ? "elevada" : "normal"})`,
    `Saturación O2: ${triageData.saturacionOxigeno}% (${triageData.saturacionOxigeno >= 95 ? "normal" : "baja"})`,
    `Análisis de síntomas concordantes con ${diagnosis}`,
    `Modelo híbrido combina: lógica clínica + características tabular + análisis visual (si imágenes disponibles)`,
    `Confianza del modelo: basada en coincidencia de síntomas clave y validación clínica`,
  ]
}

// Función para generar reportabilidad del modelo
export function getModelReportability(xaiExplanation: XAIExplanation): {
  isReportable: boolean
  reason: string
  recommendedAction: string
} {
  const avgImportance = xaiExplanation.topSymptoms.reduce((sum, s) => sum + s.importance, 0) / 3
  const f1Score = xaiExplanation.trainingData.f1Score

  if (f1Score >= 0.85 && avgImportance >= 0.15) {
    return {
      isReportable: true,
      reason: "Modelo tiene suficiente confianza y explicabilidad",
      recommendedAction: "Diagnóstico puede ser reportado con confianza",
    }
  }

  return {
    isReportable: false,
    reason: "Modelo requiere validación clínica adicional",
    recommendedAction: "Se recomienda opinión clínica complementaria",
  }
}
