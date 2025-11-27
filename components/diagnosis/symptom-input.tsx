"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { MedicalSymptoms } from "@/lib/medical-logic"
import { sintomasTexto } from "@/lib/medical-logic"

interface SymptomInputProps {
  onSubmit: (symptoms: MedicalSymptoms) => void
  isLoading?: boolean
}

export function SymptomInput({ onSubmit, isLoading }: SymptomInputProps) {
  const [symptoms, setSymptoms] = useState<MedicalSymptoms>({})

  const sintomases = Object.entries(sintomasTexto)

  const handleSymptomChange = (key: string, value: boolean) => {
    setSymptoms((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleSubmit = () => {
    const hasSymptoms = Object.values(symptoms).some((v) => v === true)
    if (hasSymptoms) {
      onSubmit(symptoms)
    }
  }

  return (
    <Card className="border-l-4 border-l-blue-600">
      <CardHeader>
        <CardTitle>Entrada de Síntomas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sintomases.map(([key, label]) => (
            <div key={key} className="flex items-center space-x-3">
              <Checkbox
                id={key}
                checked={symptoms[key] || false}
                onCheckedChange={(checked) => handleSymptomChange(key, checked as boolean)}
                disabled={isLoading}
              />
              <Label htmlFor={key} className="cursor-pointer font-medium">
                {label}
              </Label>
            </div>
          ))}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!Object.values(symptoms).some((v) => v === true) || isLoading}
          className="w-full py-6 text-base"
        >
          {isLoading ? "Analizando síntomas..." : "Diagnosticar por Síntomas"}
        </Button>

        <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg text-sm text-blue-800 dark:text-blue-300">
          <p className="font-medium mb-2">Nota importante:</p>
          <p>
            Este sistema usa lógica médica clínica para proponer diagnósticos basados en síntomas. Siempre requiere
            validación del especialista.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
