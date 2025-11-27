"use client"

import React from "react"

// Sistema de atajos de teclado para diagnóstico rápido en contexto clínico de presión
export const clinicalShortcuts = {
  // Atajos para síntomas comunes
  "alt+o": "Dolor de oído",
  "alt+p": "Pérdida auditiva",
  "alt+s": "Secreción del oído",
  "alt+n": "Congestión nasal",
  "alt+e": "Estornudos frecuentes",
  "alt+g": "Dolor de garganta",
  "alt+c": "Tos",
  "alt+f": "Fiebre",
  "alt+r": "Ronquera",
  "alt+b": "Sangrado nasal",
  "alt+d": "Dolor facial",

  // Atajos para acciones
  "ctrl+enter": "Generar diagnóstico",
  "ctrl+p": "Descargar reporte",
  "ctrl+r": "Nuevo diagnóstico",
  "ctrl+s": "Guardar datos",
  esc: "Cancelar",
}

export function useClinicaShortcuts(callbacks: Record<string, () => void>) {
  React.useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const key = `${event.ctrlKey ? "ctrl+" : ""}${event.altKey ? "alt+" : ""}${event.key.toLowerCase()}`

      // Evitar conflictos con atajos del sistema
      if (event.key === "Escape") {
        callbacks["esc"]?.()
        return
      }

      for (const [shortcut, callback] of Object.entries(callbacks)) {
        if (key === shortcut || event.key === shortcut.split("+").pop()) {
          event.preventDefault()
          callback()
        }
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [callbacks])
}
