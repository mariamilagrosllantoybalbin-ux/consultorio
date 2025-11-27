"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft } from "lucide-react"

interface Patient {
  id?: string
  nombre: string
  apellido: string
  edad: number
  cedula: string
  genero: "M" | "F"
  telefono: string
  email: string
  diagnostico: string
  fecha_ingreso: string
}

interface PatientFormProps {
  patient?: Patient
  onSubmit: (patient: Omit<Patient, "id">) => void
  onCancel: () => void
}

export function PatientForm({ patient, onSubmit, onCancel }: PatientFormProps) {
  const [formData, setFormData] = useState<Omit<Patient, "id">>({
    nombre: patient?.nombre || "",
    apellido: patient?.apellido || "",
    edad: patient?.edad || 0,
    cedula: patient?.cedula || "",
    genero: patient?.genero || "M",
    telefono: patient?.telefono || "",
    email: patient?.email || "",
    diagnostico: patient?.diagnostico || "",
    fecha_ingreso: patient?.fecha_ingreso || new Date().toISOString().split("T")[0],
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "edad" ? Number.parseInt(value) || 0 : value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.nombre && formData.apellido && formData.cedula) {
      onSubmit(formData)
    }
  }

  return (
    <div className="max-w-2xl">
      <Button variant="ghost" onClick={onCancel} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Volver
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{patient ? "Editar Paciente" : "Registrar Nuevo Paciente"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre *</label>
                <Input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Juan" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Apellido *</label>
                <Input
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  placeholder="García"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Cédula *</label>
                <Input name="cedula" value={formData.cedula} onChange={handleChange} placeholder="12345678" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Edad</label>
                <Input type="number" name="edad" value={formData.edad} onChange={handleChange} placeholder="45" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Género</label>
                <select
                  name="genero"
                  value={formData.genero}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                >
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Teléfono</label>
                <Input
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="+51 976 543 210"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="juan@email.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Diagnóstico</label>
                <Input
                  name="diagnostico"
                  value={formData.diagnostico}
                  onChange={handleChange}
                  placeholder="Otitis Media"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Fecha de Ingreso</label>
                <Input type="date" name="fecha_ingreso" value={formData.fecha_ingreso} onChange={handleChange} />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" size="lg" className="flex-1">
                {patient ? "Actualizar Paciente" : "Registrar Paciente"}
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={onCancel} className="flex-1 bg-transparent">
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
