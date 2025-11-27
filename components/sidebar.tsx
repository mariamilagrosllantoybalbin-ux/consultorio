"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Brain,
  FileText,
  Users,
  Settings,
  Home,
  BarChart3,
  Stethoscope,
  LogOut,
  CheckCircle2,
  Calendar,
} from "lucide-react"

interface SidebarProps {
  role?: "medico" | "asistente" | "admin"
  userName?: string
  onLogout?: () => void
  currentModule?: string
  onModuleChange?: (module: string) => void
}

const baseMenuItems = [
  { icon: Home, label: "Dashboard", id: "dashboard" },
  { icon: Stethoscope, label: "Diagnóstico Integral", id: "analysis" },
  { icon: Users, label: "Pacientes", id: "patients" },
  { icon: Calendar, label: "Agenda", id: "scheduling" },
  { icon: FileText, label: "Reportes", id: "reports" },
  { icon: BarChart3, label: "Estadísticas", id: "stats" },
  { icon: Brain, label: "Modelo IA", id: "ai-model" },
  { icon: CheckCircle2, label: "Validación Tesis", id: "validation" },
]

const adminMenuItems = [{ icon: Settings, label: "Configuración", id: "settings" }]

export function Sidebar({
  role = "medico",
  userName = "Dr. Rodriguez",
  onLogout,
  currentModule = "dashboard",
  onModuleChange = () => {},
}: SidebarProps) {
  const [activeItem, setActiveItem] = useState(currentModule)

  let menuItems = baseMenuItems
  if (role === "asistente") {
    menuItems = baseMenuItems.filter((item) => item.id !== "analysis")
  }
  if (role === "admin") {
    menuItems = [...baseMenuItems, ...adminMenuItems]
  }

  const roleLabels = {
    medico: "Médico Especialista ORL",
    asistente: "Asistente Médico / Enfermero",
    admin: "Administrador",
  }

  const handleModuleChange = (id: string) => {
    setActiveItem(id)
    onModuleChange(id)
  }

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
            <Stethoscope className="w-6 h-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-sidebar-foreground font-space-grotesk">Sistema ORL</h1>
            <p className="text-sm text-muted-foreground">Centro Médico Huancayo</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Button
              key={item.id}
              variant={activeItem === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 h-12",
                activeItem === item.id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
              onClick={() => handleModuleChange(item.id)}
              disabled={role === "asistente" && item.id === "analysis"}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-primary-foreground">{userName.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{userName}</p>
            <p className="text-xs text-muted-foreground">{roleLabels[role]}</p>
          </div>
        </div>

        <Button variant="outline" className="w-full justify-start gap-2 bg-transparent" onClick={onLogout}>
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  )
}
