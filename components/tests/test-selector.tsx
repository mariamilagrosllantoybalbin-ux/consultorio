'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Loader, AlertCircle } from 'lucide-react'

interface TestSelectorProps {
  onTestsSelected: (tests: any[]) => void
}

export function TestSelector({ onTestsSelected }: TestSelectorProps) {
  const [tests, setTests] = useState<any[]>([])
  const [selectedTests, setSelectedTests] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchTests()
  }, [])

  const fetchTests = async () => {
    try {
      const response = await fetch('/api/tests/list')
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al cargar pruebas')
        return
      }

      setTests(data.pruebasMedicas || [])
    } catch (err) {
      setError('Error de conexión')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleTest = (testId: number) => {
    setSelectedTests(prev =>
      prev.includes(testId) ? prev.filter(id => id !== testId) : [...prev, testId]
    )
  }

  const handleConfirm = () => {
    const selected = tests.filter(t => selectedTests.includes(t.id))
    onTestsSelected(selected)
  }

  const basicTests = tests.filter(t => t.tipo === 'basica')
  const specializedTests = tests.filter(t => t.tipo === 'especializada')

  if (loading) {
    return <div className="flex items-center justify-center p-8"><Loader className="w-6 h-6 animate-spin" /></div>
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Basic Tests */}
      <Card>
        <CardHeader>
          <CardTitle>Pruebas Básicas</CardTitle>
          <CardDescription>Pruebas de laboratorio estándar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {basicTests.map(test => (
            <div key={test.id} className="flex items-center space-x-2">
              <Checkbox
                id={`test-${test.id}`}
                checked={selectedTests.includes(test.id)}
                onCheckedChange={() => toggleTest(test.id)}
              />
              <Label htmlFor={`test-${test.id}`} className="flex-1 cursor-pointer">
                <div className="font-medium">{test.nombre}</div>
                <p className="text-sm text-muted-foreground">{test.descripcion}</p>
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Specialized Tests */}
      <Card>
        <CardHeader>
          <CardTitle>Pruebas Especializadas</CardTitle>
          <CardDescription>Pruebas especializadas en ORL</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {specializedTests.map(test => (
            <div key={test.id} className="flex items-center space-x-2">
              <Checkbox
                id={`test-${test.id}`}
                checked={selectedTests.includes(test.id)}
                onCheckedChange={() => toggleTest(test.id)}
              />
              <Label htmlFor={`test-${test.id}`} className="flex-1 cursor-pointer">
                <div className="font-medium">{test.nombre}</div>
                <p className="text-sm text-muted-foreground">{test.descripcion}</p>
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Selected Summary */}
      {selectedTests.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm font-medium mb-2">Pruebas Seleccionadas: {selectedTests.length}</p>
            <div className="flex flex-wrap gap-2">
              {tests
                .filter(t => selectedTests.includes(t.id))
                .map(t => (
                  <Badge key={t.id}>{t.nombre}</Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Button */}
      <Button
        onClick={handleConfirm}
        disabled={selectedTests.length === 0}
        className="w-full"
      >
        Confirmar Pruebas Seleccionadas
      </Button>
    </div>
  )
}
