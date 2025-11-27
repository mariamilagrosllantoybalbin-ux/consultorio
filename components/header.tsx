"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Bell, Search, Moon, Sun, LogOut } from "lucide-react"
import { useState } from "react"

interface HeaderProps {
  userName?: string
  role?: "medico" | "asistente" | "admin"
  onLogout?: () => void
}

export function Header({ userName = "Dr. Rodriguez", role = "medico", onLogout }: HeaderProps) {
  const [isDark, setIsDark] = useState(false)

  const toggleTheme = () => {
    setIsDark(!isDark)
    document.documentElement.classList.toggle("dark")
  }

  const roleColors = {
    medico: "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400",
    asistente: "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400",
    admin: "bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400",
  }

  return (
    <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-between">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar pacientes, diagnósticos..." className="pl-10 w-80" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${roleColors[role]}`}>
          {role === "medico" ? "Médico" : role === "asistente" ? "Asistente" : "Admin"}
        </div>

        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>

        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full text-xs flex items-center justify-center">
            <span className="w-1.5 h-1.5 bg-destructive-foreground rounded-full"></span>
          </span>
        </Button>

        <div className="text-right border-r border-border pr-4">
          <p className="text-sm font-medium">{userName}</p>
          <p className="text-xs text-muted-foreground">
            {new Date().toLocaleDateString("es-ES", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        <Button variant="ghost" size="icon" onClick={onLogout} title="Cerrar sesión">
          <LogOut className="w-5 h-5 text-red-600 hover:text-red-700" />
        </Button>
      </div>
    </header>
  )
}
