// Sistema de lógica médica clínica para diagnósticos ORL
// Implementa reglas de decisión médicas y fusión con ML

export interface MedicalSymptoms {
  dolor_oido?: boolean
  perdida_auditiva?: boolean
  secrecion_oido?: boolean
  dolor_facial?: boolean
  congestion_nasal?: boolean
  estornudos?: boolean
  dolor_garganta?: boolean
  fiebre?: boolean
  tos?: boolean
  ronquera?: boolean
  sangrado_nasal?: boolean
  ganglios_inflamados?: boolean
  fatiga_vocal?: boolean
  obstruccion_nasal_cronica?: boolean
  [key: string]: boolean | undefined
}

export interface DiagnosisResult {
  diagnosticoPrincipal: string
  probabilidad: number
  severidad: "Leve" | "Moderada" | "Severa"
  sintomasDetectados: string[]
  sintomasComplementarios: string[]
  explicacionLogica: string
  recomendaciones: string[]
  necesitaImagen: boolean
}

// Base de datos de patrones clínicos ORL
const patronesClinicosORL = {
  "Otitis Media": {
    sintomasClaves: ["dolor_oido", "perdida_auditiva"],
    sintomasComplementarios: ["fiebre", "secrecion_oido"],
    descripcion: "Inflamación del oído medio con posible efusión de líquido",
  },
  Sinusitis: {
    sintomasClaves: ["dolor_facial", "congestion_nasal"],
    sintomasComplementarios: ["tos", "fiebre"],
    descripcion: "Inflamación de los senos paranasales",
  },
  "Rinitis Alérgica": {
    sintomasClaves: ["estornudos", "congestion_nasal"],
    sintomasComplementarios: ["secrecion_clara"],
    descripcion: "Reacción alérgica de las vías nasales",
  },
  Faringitis: {
    sintomasClaves: ["dolor_garganta", "fiebre"],
    sintomasComplementarios: ["ganglios_inflamados"],
    descripcion: "Inflamación de la faringe generalmente por infección",
  },
  Laringitis: {
    sintomasClaves: ["ronquera", "tos"],
    sintomasComplementarios: ["dolor_garganta", "fatiga_vocal"],
    descripcion: "Inflamación de la laringe con afectación de la voz",
  },
  Epistaxis: {
    sintomasClaves: ["sangrado_nasal"],
    sintomasComplementarios: ["obstruccion_nasal"],
    descripcion: "Sangrado nasal que puede ser anterior o posterior",
  },
  "Obstrucción Nasal Crónica": {
    sintomasClaves: ["obstruccion_nasal_cronica", "congestion_nasal"],
    sintomasComplementarios: [],
    descripcion: "Obstrucción persistente de las vías nasales",
  },
}

// Motor de lógica médica basada en reglas
export function aplicarLogicaMedica(sintomas: MedicalSymptoms): DiagnosisResult {
  let mejorDiagnostico: DiagnosisResult | null = null
  let maxPuntuacion = 0

  for (const [enfermedad, patron] of Object.entries(patronesClinicosORL)) {
    let puntuacion = 0
    const sintomasDetectados: string[] = []
    const sintomasComplementarios: string[] = []

    // Evaluar síntomas clave (mayor peso)
    for (const sintoma of patron.sintomasClaves) {
      if (sintomas[sintoma]) {
        puntuacion += 50
        sintomasDetectados.push(sintoma)
      }
    }

    // Evaluar síntomas complementarios
    for (const sintoma of patron.sintomasComplementarios) {
      if (sintomas[sintoma]) {
        puntuacion += 20
        sintomasComplementarios.push(sintoma)
      }
    }

    // Si tiene síntomas clave, es un diagnóstico válido
    if (puntuacion > maxPuntuacion && sintomasDetectados.length > 0) {
      maxPuntuacion = puntuacion
      mejorDiagnostico = {
        diagnosticoPrincipal: enfermedad,
        probabilidad: Math.min(100, 60 + sintomasDetectados.length * 15 + sintomasComplementarios.length * 5),
        severidad: determinaSeveridad(enfermedad, sintomasComplementarios),
        sintomasDetectados,
        sintomasComplementarios,
        explicacionLogica: generaExplicacion(enfermedad, sintomasDetectados, sintomasComplementarios),
        recomendaciones: generaRecomendaciones(enfermedad, sintomasComplementarios),
        necesitaImagen: necesitaImagenDiagnostica(enfermedad),
      }
    }
  }

  if (!mejorDiagnostico) {
    return {
      diagnosticoPrincipal: "Revisión médica recomendada",
      probabilidad: 0,
      severidad: "Leve",
      sintomasDetectados: Object.keys(sintomas).filter((k) => sintomas[k]),
      sintomasComplementarios: [],
      explicacionLogica: "Los síntomas reportados no coinciden con patrones clínicos claros.",
      recomendaciones: ["Evaluación clínica directa"],
      necesitaImagen: true,
    }
  }

  return mejorDiagnostico
}

function determinaSeveridad(enfermedad: string, sintomasComplementarios: string[]): "Leve" | "Moderada" | "Severa" {
  const severidadBase: Record<string, "Leve" | "Moderada" | "Severa"> = {
    "Otitis Media": "Moderada",
    Sinusitis: "Moderada",
    "Rinitis Alérgica": "Leve",
    Faringitis: "Moderada",
    Laringitis: "Leve",
    Epistaxis: "Moderada",
    "Obstrucción Nasal Crónica": "Leve",
  }

  return severidadBase[enfermedad] || "Leve"
}

function generaExplicacion(
  enfermedad: string,
  sintomasDetectados: string[],
  sintomasComplementarios: string[],
): string {
  const patron = patronesClinicosORL[enfermedad as keyof typeof patronesClinicosORL]
  if (!patron) return "Diagnóstico sin clasificación conocida"

  const sintomasStr = sintomasDetectados.join(" + ")
  const complementariosStr = sintomasComplementarios.length > 0 ? ` más ${sintomasComplementarios.join(" y ")}` : ""

  return `Lógica clínica detectó ${sintomasStr}${complementariosStr}. ${patron.descripcion}`
}

function generaRecomendaciones(enfermedad: string, sintomasComplementarios: string[]): string[] {
  const recomendacionesBase: Record<string, string[]> = {
    "Otitis Media": [
      "Otoscopia directa para confirmación",
      "Valorar antibióticos si hay fiebre",
      "Seguimiento a 7-10 días",
    ],
    Sinusitis: [
      "TC de senos paranasales si es necesario",
      "Lavados nasales frecuentes",
      "Descongestionantes según indicación",
    ],
    "Rinitis Alérgica": [
      "Identificar alérgeno causal",
      "Antihistamínicos según necesidad",
      "Lavados nasales frecuentes",
    ],
    Faringitis: ["Test rápido de estreptococo", "Antibióticos si es bacteriana", "Sintomáticos (analgésicos)"],
    Laringitis: ["Reposo vocal completo", "Humidificación del aire", "Evitar irritantes"],
    Epistaxis: ["Presión y hielo", "Valorar origen anterior vs posterior", "Cauterización si recurrente"],
    "Obstrucción Nasal Crónica": ["Rinoscopia nasal", "Valorar cirugía si impacta calidad de vida"],
  }

  return recomendacionesBase[enfermedad] || ["Evaluación especializada"]
}

function necesitaImagenDiagnostica(enfermedad: string): boolean {
  const enfermedadesConImagen = ["Sinusitis", "Epistaxis", "Obstrucción Nasal Crónica"]
  return enfermedadesConImagen.includes(enfermedad)
}

export const sintomasTexto: Record<string, string> = {
  dolor_oido: "Dolor de oído",
  perdida_auditiva: "Pérdida auditiva",
  secrecion_oido: "Secreción del oído",
  dolor_facial: "Dolor facial",
  congestion_nasal: "Congestión nasal",
  estornudos: "Estornudos",
  dolor_garganta: "Dolor de garganta",
  fiebre: "Fiebre",
  tos: "Tos",
  ronquera: "Ronquera",
  sangrado_nasal: "Sangrado nasal",
  ganglios_inflamados: "Ganglios inflamados",
  fatiga_vocal: "Fatiga vocal",
  obstruccion_nasal_cronica: "Obstrucción nasal crónica",
}

export function calculateBMI(peso: number, talla: number): number {
  if (talla === 0) return 0
  const tallaEnMetros = talla / 100
  return Math.round((peso / (tallaEnMetros * tallaEnMetros)) * 10) / 10
}

export interface TriageData {
  presionArterial: string
  temperatura: number
  saturacionOxigeno: number
  pulso: number
  peso: number
  talla: number
  imc: number
  observaciones: string
}

export function calculateDiagnosis(
  selectedSymptoms: string[],
  triageData: TriageData,
): {
  diagnosis: string
  confidence: number
  riskLevel: string
  keySymptoms: string[]
  recommendations: string[]
} {
  // Mapear síntomas seleccionados a formato de medical-logic
  const symptomMap: Record<string, keyof MedicalSymptoms> = {
    "Dolor de oído": "dolor_oido",
    "Pérdida auditiva": "perdida_auditiva",
    "Secreción del oído": "secrecion_oido",
    "Congestión nasal": "congestion_nasal",
    "Estornudos frecuentes": "estornudos",
    "Dolor de garganta": "dolor_garganta",
    Tos: "tos",
    Fiebre: "fiebre",
    Ronquera: "ronquera",
    "Sangrado nasal": "sangrado_nasal",
    "Dolor facial": "dolor_facial",
  }

  const medicalSymptoms: MedicalSymptoms = {}
  for (const symptom of selectedSymptoms) {
    const key = symptomMap[symptom]
    if (key) {
      medicalSymptoms[key] = true
    }
  }

  // Aplicar lógica médica
  const result = aplicarLogicaMedica(medicalSymptoms)

  // Determinar nivel de riesgo basado en triaje
  let riskLevel = "Bajo"
  if (triageData.temperatura > 38.5 || triageData.saturacionOxigeno < 95) {
    riskLevel = "Alto"
  } else if (triageData.temperatura > 38 || triageData.saturacionOxigeno < 97) {
    riskLevel = "Medio"
  }

  return {
    diagnosis: result.diagnosticoPrincipal,
    confidence: result.probabilidad,
    riskLevel,
    keySymptoms: result.sintomasDetectados,
    recommendations: result.recomendaciones,
  }
}
