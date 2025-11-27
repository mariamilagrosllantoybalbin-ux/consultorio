interface DiagnosisPattern {
  condition: string
  symptoms: string[]
  requiredSymptoms: number
  confidenceMultiplier: number
  commonInORL: boolean
}

const ORL_DIAGNOSES: DiagnosisPattern[] = [
  {
    condition: 'Rinitis Alérgica',
    symptoms: ['estornudos', 'congestión nasal', 'picazón', 'lagrimeo', 'alergia'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.95,
    commonInORL: true,
  },
  {
    condition: 'Sinusitis',
    symptoms: ['congestión nasal', 'dolor facial', 'secreción nasal', 'tos', 'fiebre'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.90,
    commonInORL: true,
  },
  {
    condition: 'Faringitis',
    symptoms: ['dolor de garganta', 'dificultad para tragar', 'enrojecimiento', 'fiebre', 'flema'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.92,
    commonInORL: true,
  },
  {
    condition: 'Otitis Media',
    symptoms: ['dolor de oído', 'pérdida de audición', 'acúfenos', 'sensación de presión', 'fiebre'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.88,
    commonInORL: true,
  },
  {
    condition: 'Pérdida Auditiva Conductiva',
    symptoms: ['pérdida de audición', 'acúfenos', 'mareos', 'sensación de presión'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.85,
    commonInORL: true,
  },
  {
    condition: 'Laringitis',
    symptoms: ['ronquera', 'pérdida de voz', 'dolor de garganta', 'tos', 'garganta seca'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.90,
    commonInORL: true,
  },
  {
    condition: 'Resfriado Común',
    symptoms: ['congestión nasal', 'tos', 'estornudos', 'dolor de garganta'],
    requiredSymptoms: 2,
    confidenceMultiplier: 0.75,
    commonInORL: true,
  },
]

export interface DiagnosisResult {
  diagnosisPrincipal: string
  confidencia: number
  diagnosticosAlternativos: string[]
  explicacion: string
  recomendaciones: string[]
}

export function calculateDiagnosisSuggestion(
  symptoms: string[],
  triageData: any,
  allergies: string[]
): DiagnosisResult {
  const symptomsLower = symptoms.map(s => s.toLowerCase())
  
  const diagnosisScores = ORL_DIAGNOSES.map(diagnosis => {
    const matchingSymptoms = diagnosis.symptoms.filter(s =>
      symptomsLower.some(ps => ps.includes(s.toLowerCase()) || s.toLowerCase().includes(ps))
    ).length

    const matchPercentage = matchingSymptoms / diagnosis.requiredSymptoms
    let confidence = matchPercentage * diagnosis.confidenceMultiplier * 100

    // Boost confidence based on allergies
    if (allergies.some(a => 
      diagnosis.symptoms.some(s => a.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(a.toLowerCase()))
    )) {
      confidence *= 1.15
    }

    // Adjust based on vital signs
    if (triageData?.temperatura > 38) {
      if (diagnosis.condition.includes('Faringitis') || diagnosis.condition.includes('Sinusitis')) {
        confidence *= 1.2
      }
    }

    return {
      condition: diagnosis.condition,
      confidence: Math.min(confidence, 99),
      matchingSymptoms,
      totalRequired: diagnosis.requiredSymptoms,
    }
  }).sort((a, b) => b.confidence - a.confidence)

  const mainDiagnosis = diagnosisScores[0]
  const alternatives = diagnosisScores.slice(1, 4).map(d => d.condition)

  const recomendaciones = generateRecommendations(mainDiagnosis.condition, triageData)

  return {
    diagnosisPrincipal: mainDiagnosis.condition,
    confidencia: Math.round(mainDiagnosis.confidence),
    diagnosticosAlternativos: alternatives,
    explicacion: `Diagnosis basado en ${mainDiagnosis.matchingSymptoms} síntomas detectados con coincidencia en los patrones clínicos.`,
    recomendaciones,
  }
}

function generateRecommendations(diagnosis: string, triageData: any): string[] {
  const recommendations: { [key: string]: string[] } = {
    'Rinitis Alérgica': [
      'Realizar pruebas de alergia',
      'Prescribir antihistamínicos',
      'Evitar alérgenos identificados',
      'Considerar inmunoterapia',
    ],
    'Sinusitis': [
      'Realizar tomografía de senos paranasales',
      'Prescribir antibióticos si es bacteriana',
      'Usar descongestivos',
      'Enjuagues con solución salina',
    ],
    'Faringitis': [
      'Realizar cultivo de garganta',
      'Prescribir antibióticos si es bacteriana',
      'Analgésicos y antiinflamatorios',
      'Reposo y líquidos abundantes',
    ],
    'Otitis Media': [
      'Realizar audiometría',
      'Prescribir antibióticos',
      'Analgésicos para el dolor',
      'Seguimiento otológico',
    ],
    'Pérdida Auditiva Conductiva': [
      'Audiometría completa',
      'Timpanometría',
      'Considerar referencia a audiólogo',
      'Evaluación para posible cirugía',
    ],
    'Laringitis': [
      'Reposo vocal completo',
      'Humidificación del aire',
      'Analgésicos suaves',
      'Hidratación adecuada',
    ],
  }

  return recommendations[diagnosis] || [
    'Seguimiento clínico regular',
    'Monitorear síntomas',
    'Realizar pruebas adicionales según sea necesario',
  ]
}

export function calculateDiagnosisConfidence(
  matchingFactors: number,
  totalFactors: number,
  hasAllergyMatch: boolean
): number {
  let baseConfidence = (matchingFactors / totalFactors) * 85
  if (hasAllergyMatch) {
    baseConfidence += 10
  }
  return Math.min(baseConfidence, 99)
}
