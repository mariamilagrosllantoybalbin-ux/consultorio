"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, X, FileImage, File, AlertCircle, CheckCircle2 } from "lucide-react"
import {
  validateMedicalFile,
  readFileAsDataUrl,
  generateSecureFileName,
  getFileCategory,
  formatFileSize,
  type MedicalFile,
} from "@/lib/file-security"

interface MedicalImageUploaderProps {
  patientId: string
  onFilesSelected: (files: MedicalFile[]) => void
  maxFiles?: number
}

export function MedicalImageUploader({ patientId, onFilesSelected, maxFiles = 10 }: MedicalImageUploaderProps) {
  const [uploadedFiles, setUploadedFiles] = useState<MedicalFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const handleFilesDrop = async (droppedFiles: FileList | null) => {
    if (!droppedFiles) return

    setErrors([])
    const newErrors: string[] = []
    const newFiles: MedicalFile[] = []

    for (let i = 0; i < Math.min(droppedFiles.length, maxFiles - uploadedFiles.length); i++) {
      const file = droppedFiles[i]
      const validation = validateMedicalFile(file)

      if (!validation.valid) {
        newErrors.push(`${file.name}: ${validation.error}`)
        continue
      }

      try {
        const dataUrl = await readFileAsDataUrl(file)
        const secureName = generateSecureFileName(file.name, patientId)

        newFiles.push({
          id: Date.now().toString() + i,
          fileName: file.name,
          fileType: getFileCategory(file.type),
          fileSize: file.size,
          uploadedAt: new Date().toISOString(),
          patientId,
          dataUrl,
        })
      } catch (error) {
        newErrors.push(`${file.name}: Error al procesar el archivo`)
      }
    }

    if (newFiles.length > 0) {
      const updatedFiles = [...uploadedFiles, ...newFiles]
      setUploadedFiles(updatedFiles)
      onFilesSelected(updatedFiles)
    }

    if (newErrors.length > 0) {
      setErrors(newErrors)
    }
  }

  const handleRemoveFile = (fileId: string) => {
    const updatedFiles = uploadedFiles.filter((f) => f.id !== fileId)
    setUploadedFiles(updatedFiles)
    onFilesSelected(updatedFiles)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileImage className="w-5 h-5" />
          Carga de Imágenes Médicas
        </CardTitle>
        <CardDescription>Archivos JPEG, PNG, WEBP o PDF (máx. 50MB)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFilesDrop(e.dataTransfer.files)
          }}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
          }`}
        >
          <Upload className={`w-10 h-10 mx-auto mb-2 ${isDragging ? "text-blue-500" : "text-gray-400"}`} />
          <p className="font-medium text-gray-700 mb-1">Arrastra archivos aquí</p>
          <p className="text-sm text-gray-500 mb-4">o haz clic para seleccionar</p>
          <input
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={(e) => handleFilesDrop(e.target.files)}
            className="hidden"
            id="file-input"
          />
          <Button asChild variant="outline">
            <label htmlFor="file-input" className="cursor-pointer">
              Seleccionar Archivos
            </label>
          </Button>
        </div>

        {/* Errores */}
        {errors.length > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-2">
            {errors.map((error, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            ))}
          </div>
        )}

        {/* Archivos Cargados */}
        {uploadedFiles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">
              Archivos cargados ({uploadedFiles.length}/{maxFiles})
            </p>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-start gap-3 flex-1">
                    {file.fileType === "imagen" ? (
                      <div className="w-12 h-12 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                        <FileImage className="w-6 h-6 text-blue-600" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-red-100 rounded flex items-center justify-center flex-shrink-0">
                        <File className="w-6 h-6 text-red-600" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{file.fileName}</p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.fileSize)} - {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveFile(file.id)}
                    className="ml-2 flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preview de imágenes */}
        {uploadedFiles.filter((f) => f.fileType === "imagen").length > 0 && (
          <div className="border-t pt-4">
            <p className="text-sm font-medium mb-3">Vista Previa de Imágenes</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {uploadedFiles
                .filter((f) => f.fileType === "imagen" && f.dataUrl)
                .map((file) => (
                  <div key={file.id} className="relative">
                    <img
                      src={file.dataUrl || "/placeholder.svg"}
                      alt={file.fileName}
                      className="w-full h-24 object-cover rounded-lg border"
                    />
                    <p className="text-xs text-center mt-1 truncate">{file.fileName}</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
