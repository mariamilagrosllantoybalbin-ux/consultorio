// Utilidades para manejo seguro de archivos médicos

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const ALLOWED_PDF_TYPES = ["application/pdf"]
export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB

export interface MedicalFile {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  uploadedAt: string
  patientId: string
  dataUrl?: string // Para preview en el navegador
}

export function validateMedicalFile(file: File): { valid: boolean; error?: string } {
  // Validar tamaño
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "El archivo excede el tamaño máximo permitido (50MB)" }
  }

  // Validar tipo
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type)
  const isPdf = ALLOWED_PDF_TYPES.includes(file.type)

  if (!isImage && !isPdf) {
    return { valid: false, error: "Tipo de archivo no permitido. Solo PNG, JPG, WEBP y PDF" }
  }

  // Validar extensión
  const fileName = file.name.toLowerCase()
  const validExtensions = [".jpg", ".jpeg", ".png", ".webp", ".pdf"]
  const hasValidExtension = validExtensions.some((ext) => fileName.endsWith(ext))

  if (!hasValidExtension) {
    return { valid: false, error: "Extensión de archivo no válida" }
  }

  return { valid: true }
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function generateSecureFileName(originalName: string, patientId: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(7)
  const extension = originalName.split(".").pop()
  return `patient_${patientId}_${timestamp}_${random}.${extension}`
}

export function getFileCategory(mimeType: string): "imagen" | "documento" | "desconocido" {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) return "imagen"
  if (ALLOWED_PDF_TYPES.includes(mimeType)) return "documento"
  return "desconocido"
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
}
