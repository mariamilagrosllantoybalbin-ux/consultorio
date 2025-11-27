"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Lock, Mail, Shield, Stethoscope, Activity } from "lucide-react"

interface AuthPageProps {
  onLogin: (role: "medico" | "asistente" | "admin", name: string) => void
}

export function AuthPage({ onLogin }: AuthPageProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRole, setSelectedRole] = useState<"medico" | "asistente" | "admin">("medico")

  const roles = [
    { id: "medico", label: "Médico Especialista ORL", icon: Stethoscope, color: "bg-blue-600" },
    { id: "asistente", label: "Asistente Médico", icon: Activity, color: "bg-green-600" },
    { id: "admin", label: "Administrador", icon: Shield, color: "bg-purple-600" },
  ]

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    const userName = email.split("@")[0]
    onLogin(selectedRole, userName)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="hidden md:block space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-full">
              <Stethoscope className="w-4 h-4" />
              <span className="text-sm font-medium">Sistema Médico ORL</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Diagnóstico Asistido por IA</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Plataforma profesional de diagnóstico inteligente para otorrinolaringología
            </p>
          </div>

          <div className="space-y-3 pt-8">
            {[
              "✓ Análisis de imágenes con Machine Learning",
              "✓ Reportes médicos automatizados",
              "✓ Historial completo de pacientes",
              "✓ Cumplimiento de estándares HIPAA",
              "✓ Explicabilidad del modelo de IA",
            ].map((feature) => (
              <div key={feature} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right side - Login Form */}
        <Card className="border-0 shadow-2xl">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>Accede con tu cuenta profesional</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Role Selection */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Selecciona tu rol</label>
              <div className="grid gap-2">
                {roles.map((role) => {
                  const Icon = role.icon
                  const isSelected = selectedRole === role.id
                  return (
                    <button
                      key={role.id}
                      onClick={() => setSelectedRole(role.id as "medico" | "asistente" | "admin")}
                      className={`p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                        isSelected
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isSelected ? "text-blue-600" : "text-gray-400"}`} />
                      <span className={isSelected ? "text-blue-600 font-medium" : "text-gray-700 dark:text-gray-300"}>
                        {role.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Correo electrónico</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="doctor@hospitalorl.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contraseña</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Security Note */}
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg flex items-start gap-2">
                <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Sistema seguro con encriptación HIPAA. Todos los datos están protegidos.
                </p>
              </div>

              <Button type="submit" className="w-full py-6 text-base">
                Acceder al Sistema
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg text-center text-xs text-gray-600 dark:text-gray-400">
              <p>Demo: email@example.com / password123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
