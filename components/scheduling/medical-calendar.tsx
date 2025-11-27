"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Bell, CheckCircle, Clock } from "lucide-react"

interface Appointment {
  id: string
  patientName: string
  date: string
  time: string
  reason: string
  status: "confirmado" | "pendiente" | "completado"
  followUp: boolean
}

export function MedicalCalendar() {
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: "1",
      patientName: "Juan García López",
      date: "2025-01-20",
      time: "09:00",
      reason: "Seguimiento Otitis Media",
      status: "confirmado",
      followUp: true,
    },
    {
      id: "2",
      patientName: "María López García",
      date: "2025-01-20",
      time: "10:30",
      reason: "Consulta Sinusitis",
      status: "confirmado",
      followUp: false,
    },
    {
      id: "3",
      patientName: "Carlos Pérez",
      date: "2025-01-21",
      time: "14:00",
      reason: "Evaluación post-tratamiento",
      status: "pendiente",
      followUp: true,
    },
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmado":
        return "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400"
      case "pendiente":
        return "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-400"
      case "completado":
        return "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400"
      default:
        return "bg-gray-100 dark:bg-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Agenda Médica Inteligente</h2>
        <p className="text-muted-foreground">Gestión de citas con sugerencias automáticas de seguimiento</p>
      </div>

      {/* Recordatorios */}
      <Card className="border-l-4 border-l-orange-600">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Notificaciones y Recordatorios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950">
              <p className="text-sm font-semibold text-orange-900 dark:text-orange-100">
                2 citas hoy a las 09:00 y 10:30
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
              <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                3 seguimientos pendientes para esta semana
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Citas próximas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Citas Próximas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="p-4 rounded-lg border border-border hover:bg-muted/50 transition">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold text-foreground">{appointment.patientName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {appointment.date} • {appointment.time}
                      </span>
                    </div>
                  </div>
                  <Badge className={getStatusColor(appointment.status)}>{appointment.status}</Badge>
                </div>

                <p className="text-sm text-foreground mb-3">{appointment.reason}</p>

                {appointment.followUp && (
                  <div className="p-2 rounded bg-blue-50 dark:bg-blue-950 flex items-center gap-2 mb-3">
                    <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm text-blue-700 dark:text-blue-300">Requiere seguimiento</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Confirmar
                  </Button>
                  <Button size="sm" variant="outline">
                    Cambiar hora
                  </Button>
                  <Button size="sm" variant="outline">
                    Enviar recordatorio
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
