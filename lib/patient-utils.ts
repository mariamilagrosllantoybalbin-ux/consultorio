export function calculateAge(fechaNacimiento: string): number {
  const birthDate = new Date(fechaNacimiento)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}

export function formatDNI(dni: string): string {
  return dni.toUpperCase()
}

export function validateDNI(dni: string): boolean {
  const dniRegex = /^\d{8}[A-Z]$/
  return dniRegex.test(dni.toUpperCase())
}

export function calculateBMI(weight: number, height: number): number {
  // height en cm, weight en kg
  const heightInMeters = height / 100
  return weight / (heightInMeters * heightInMeters)
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Bajo peso'
  if (bmi < 25) return 'Peso normal'
  if (bmi < 30) return 'Sobrepeso'
  return 'Obesidad'
}
