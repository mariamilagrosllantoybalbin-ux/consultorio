export interface VitalSigns {
  temperatura: number
  presionArterial: string
  frecuenciaCardiaca: number
  frecuenciaRespiratoria: number
  peso: number
  altura: number
}

export interface TriagePriority {
  nivel: 'leve' | 'moderado' | 'grave'
  alertas: string[]
  signosNormales: boolean
}

export function validateVitalSign(sign: string, value: number): { valid: boolean; error?: string } {
  const ranges: { [key: string]: { min: number; max: number } } = {
    temperatura: { min: 35, max: 42 },
    frecuenciaCardiaca: { min: 40, max: 200 },
    frecuenciaRespiratoria: { min: 8, max: 40 },
    peso: { min: 20, max: 300 },
    altura: { min: 50, max: 250 },
  }

  if (ranges[sign]) {
    const { min, max } = ranges[sign]
    if (value < min || value > max) {
      return { valid: false, error: `${sign} fuera de rango (${min}-${max})` }
    }
  }

  return { valid: true }
}

export function determinePriority(vitals: VitalSigns): TriagePriority {
  const alertas: string[] = []
  let nivel: 'leve' | 'moderado' | 'grave' = 'leve'

  const [systolic, diastolic] = vitals.presionArterial.split('/').map(Number)

  // Check temperature
  if (vitals.temperatura > 38.5) {
    alertas.push('Fiebre elevada')
  } else if (vitals.temperatura > 38) {
    alertas.push('Fiebre moderada')
  }
  if (vitals.temperatura < 35.5) {
    alertas.push('Hipotermia')
  }

  // Check heart rate
  if (vitals.frecuenciaCardiaca > 120) {
    alertas.push('Taquicardia severa')
  } else if (vitals.frecuenciaCardiaca > 100) {
    alertas.push('Taquicardia')
  }
  if (vitals.frecuenciaCardiaca < 50) {
    alertas.push('Bradicardia')
  }

  // Check blood pressure
  if (systolic > 180 || diastolic > 110) {
    alertas.push('Hipertensión severa')
  } else if (systolic > 140 || diastolic > 90) {
    alertas.push('Hipertensión')
  }
  if (systolic < 90 || diastolic < 60) {
    alertas.push('Hipotensión')
  }

  // Check respiratory rate
  if (vitals.frecuenciaRespiratoria > 30) {
    alertas.push('Taquipnea severa')
  } else if (vitals.frecuenciaRespiratoria > 20) {
    alertas.push('Taquipnea')
  }
  if (vitals.frecuenciaRespiratoria < 10) {
    alertas.push('Bradipnea')
  }

  // Determine priority level
  if (alertas.length >= 3 || alertas.some(a => a.includes('severa'))) {
    nivel = 'grave'
  } else if (alertas.length > 0) {
    nivel = 'moderado'
  }

  return {
    nivel,
    alertas,
    signosNormales: alertas.length === 0,
  }
}

export function calculateBMI(weight: number, height: number): number {
  return weight / ((height / 100) ** 2)
}
