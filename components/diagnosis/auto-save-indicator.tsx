"use client"

import { useState, useEffect } from "react"
import { Check, AlertCircle } from "lucide-react"

interface AutoSaveIndicatorProps {
  isDirty: boolean
  onAutoSave: () => void
  saveInterval?: number
}

export function AutoSaveIndicator({ isDirty, onAutoSave, saveInterval = 30000 }: AutoSaveIndicatorProps) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")

  useEffect(() => {
    if (!isDirty) return

    const timer = setTimeout(() => {
      setStatus("saving")
      setTimeout(() => {
        onAutoSave()
        setStatus("saved")
        setTimeout(() => setStatus("idle"), 2000)
      }, 500)
    }, saveInterval)

    return () => clearTimeout(timer)
  }, [isDirty, onAutoSave, saveInterval])

  if (status === "idle") return null

  return (
    <div className="fixed bottom-4 right-4 flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700">
      {status === "saving" && (
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      )}
      {status === "saved" && <Check className="w-4 h-4 text-green-500" />}
      {status === "error" && <AlertCircle className="w-4 h-4 text-red-500" />}
      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
        {status === "saving" && "Guardando..."}
        {status === "saved" && "Guardado"}
        {status === "error" && "Error al guardar"}
      </span>
    </div>
  )
}
