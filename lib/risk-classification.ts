// Sistema de clasificación de riesgo de complicación

export interface RiskAssessment {
  riskLevel: "Bajo" | "Medio" | "Alto"
  riskScore: number // 0-100
  riskFactors: string[]
  recommendations: string[]
  urgency: "Normal" | "Prioritario" | "Urgente"
  followUpDays: number
}

export function assessComplicationRisk(
  diagnosis: string,
  patientAge: number,
  temperature: number,
  saturactionO2: number,
  symptoms: string[],
  antecedents: string,
): RiskAssessment {
  let riskScore = 0
  const riskFactors: string[] = []

  // Factor 1: Edad
  if (patientAge < 5 || patientAge > 65) {
    riskScore += 15
    riskFactors.push(`Edad de riesgo: ${patientAge} años`)
  }

  // Factor 2: Temperatura
  if (temperature > 39) {
    riskScore += 20
    riskFactors.push(`Fiebre alta: ${temperature}°C`)
  } else if (temperature > 38.5) {
    riskScore += 10
    riskFactors.push(`Fiebre moderada: ${temperature}°C`)
  }

  // Factor 3: Saturación O2
  if (saturactionO2 < 94) {
    riskScore += 25
    riskFactors.push(`Desaturación: ${saturactionO2}%`)
  } else if (saturactionO2 < 96) {
    riskScore += 15
    riskFactors.push(`Saturación baja: ${saturactionO2}%`)
  }

  // Factor 4: Síntomas severos
  const severeSymptoms = ["Sangrado nasal", "Dificultad para respirar", "Pérdida auditiva severa"]
  const hasSevereSymptoms = severeSymptoms.some((s) => symptoms.includes(s))
  if (hasSevereSymptoms) {
    riskScore += 20
    riskFactors.push("Síntomas severos detectados")
  }

  // Factor 5: Antecedentes médicos
  if (antecedents.toLowerCase().includes("diabetes")) {
    riskScore += 15
    riskFactors.push("Paciente diabético")
  }
  if (antecedents.toLowerCase().includes("inmunodeficiencia")) {
    riskScore += 20
    riskFactors.push("Inmunocompromiso")
  }
  if (antecedents.toLowerCase().includes("hipertensión")) {
    riskScore += 10
    riskFactors.push("Hipertensión arterial")
  }

  // Normalizar score a 0-100
  riskScore = Math.min(100, riskScore)

  // Determinar nivel de riesgo
  let riskLevel: "Bajo" | "Medio" | "Alto" = "Bajo"
  let urgency: "Normal" | "Prioritario" | "Urgente" = "Normal"
  let followUpDays = 14

  if (riskScore >= 70) {
    riskLevel = "Alto"
    urgency = "Urgente"
    followUpDays = 1
  } else if (riskScore >= 40) {
    riskLevel = "Medio"
    urgency = "Prioritario"
    followUpDays = 3
  } else {
    riskLevel = "Bajo"
    urgency = "Normal"
    followUpDays = 7
  }

  // Generar recomendaciones basadas en riesgo
  const recommendations: string[] = []
  if (riskLevel === "Alto") {
    recommendations.push("Evaluación hospitalaria recomendada")
    recommendations.push("Monitoreo continuo de signos vitales")
    recommendations.push("Tratamiento antibiótico intensivo si es infección bacteriana")
    recommendations.push("Considerar interconsulta con especialista en medicina interna")
  } else if (riskLevel === "Medio") {
    recommendations.push("Seguimiento ambulatorio frecuente")
    recommendations.push("Monitoreo de síntomas cada 48 horas")
    recommendations.push("Tratamiento farmacológico según protocolo")
  } else {
    recommendations.push("Tratamiento ambulatorio estándar")
    recommendations.push("Auto-cuidado en el hogar")
    recommendations.push("Seguimiento a los 7 días")
  }

  return {
    riskLevel,
    riskScore,
    riskFactors,
    recommendations,
    urgency,
    followUpDays,
  }
}

export function getRiskColor(level: string): string {
  switch (level) {
    case "Alto":
      return "bg-red-50 border-red-200 text-red-700"
    case "Medio":
      return "bg-yellow-50 border-yellow-200 text-yellow-700"
    case "Bajo":
      return "bg-green-50 border-green-200 text-green-700"
    default:
      return "bg-gray-50 border-gray-200 text-gray-700"
  }
}
