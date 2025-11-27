'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react'

interface FileUploaderProps {
  pacienteId: number
  cargadoPor?: number
  onFileUploaded: (file: any) => void
}

export function FileUploader({ pacienteId, cargadoPor, onFileUploaded }: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileType, setFileType] = useState('radiografia')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([])

  const FILE_TYPES = {
    radiografia: 'Radiografía',
    ecografia: 'Ecografía',
    audiograma: 'Audiograma',
    endoscopia: 'Endoscopia',
    laringoscopia: 'Laringoscopia',
    analisis_sangre: 'Análisis de Sangre',
    cultivo: 'Cultivo',
    otro: 'Otro',
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/tiff', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      setError('Tipo de archivo no permitido (JPEG, PNG, TIFF, PDF)')
      return
    }

    // Validate file size
    const MAX_SIZE = 50 * 1024 * 1024 // 50MB
    if (file.size > MAX_SIZE) {
      setError('Archivo demasiado grande (máximo 50MB)')
      return
    }

    setSelectedFile(file)
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('pacienteId', pacienteId.toString())
      formData.append('tipoArchivo', fileType)
      if (cargadoPor) formData.append('cargadoPor', cargadoPor.toString())

      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al cargar archivo')
        return
      }

      setUploadedFiles([...uploadedFiles, data.archivo])
      onFileUploaded(data.archivo)
      setSelectedFile(null)
    } catch (err) {
      setError('Error de conexión')
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Cargar Archivos Médicos
          </CardTitle>
          <CardDescription>
            Cargue resultados de pruebas, radiografías, ecografías, etc.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* File Type Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tipo de Archivo</label>
            <Select value={fileType} onValueChange={setFileType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FILE_TYPES).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Input */}
          <div className="space-y-2">
            <label htmlFor="file-input" className="text-sm font-medium">
              Seleccionar Archivo
            </label>
            <div className="flex gap-2">
              <input
                id="file-input"
                type="file"
                onChange={handleFileSelect}
                accept="image/jpeg,image/png,image/tiff,application/pdf"
                disabled={uploading}
                className="flex-1"
              />
              {selectedFile && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                  disabled={uploading}
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {selectedFile && (
              <p className="text-sm text-muted-foreground">
                {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
              </p>
            )}
          </div>

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="w-full"
          >
            {uploading ? 'Cargando...' : 'Cargar Archivo'}
          </Button>
        </CardContent>
      </Card>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Archivos Cargados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {uploadedFiles.map((file, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-muted rounded-md">
                <div className="flex items-center gap-2 flex-1">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <div className="text-sm">
                    <p className="font-medium">{file.nombre_original}</p>
                    <p className="text-xs text-muted-foreground">{FILE_TYPES[file.tipo_archivo as keyof typeof FILE_TYPES] || file.tipo_archivo}</p>
                  </div>
                </div>
                <Badge variant="secondary">{(file.tamaño / 1024 / 1024).toFixed(2)}MB</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
