"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Users, CheckCircle, AlertCircle, TrendingUp } from "lucide-react"

interface MainDashboardProps {
  role: "medico" | "asistente" | "admin"
  userName: string
}

export function Dashboard({ role, userName }: MainDashboardProps) {
  const diagnosticsData = [
    { name: "Lun", diagnosticos: 12, confirmados: 11 },
    { name: "Mar", diagnosticos: 15, confirmados: 14 },
    { name: "Mié", diagnosticos: 18, confirmados: 17 },
    { name: "Jue", diagnosticos: 14, confirmados: 13 },
    { name: "Vie", diagnosticos: 19, confirmados: 18 },
    { name: "Sáb", diagnosticos: 10, confirmados: 9 },
  ]

  const accuracyData = [
    { name: "Sinusitis", value: 94, fill: "#10b981" },
    { name: "Otitis", value: 91, fill: "#3b82f6" },
    { name: "Laryngitis", value: 88, fill: "#f59e0b" },
    { name: "Pólipos", value: 92, fill: "#8b5cf6" },
  ]

  const stats = [
    { label: "Pacientes Hoy", value: "24", icon: Users, color: "text-blue-600" },
    { label: "Diagnósticos", value: "18", icon: CheckCircle, color: "text-green-600" },
    { label: "Precisión IA", value: "94%", icon: TrendingUp, color: "text-emerald-600" },
    { label: "Alertas", value: "3", icon: AlertCircle, color: "text-amber-600" },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Welcome */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Bienvenido, {userName}</h1>
        <p className="text-gray-600 dark:text-gray-400">Panel de control - Sistema de Diagnóstico ORL</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 bg-gray-100 dark:bg-gray-800 rounded-lg ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Diagnósticos Semanales</CardTitle>
            <CardDescription>Tendencia de diagnósticos realizados</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={diagnosticsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="diagnosticos" fill="#3b82f6" name="Total" />
                <Bar dataKey="confirmados" fill="#10b981" name="Confirmados" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Precisión por Patología</CardTitle>
            <CardDescription>Modelo ML accuracy</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={accuracyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {accuracyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { time: "Hace 2 horas", action: "Diagnóstico confirmado", patient: "Juan García" },
              { time: "Hace 4 horas", action: "Nuevo análisis iniciado", patient: "María López" },
              { time: "Hace 6 horas", action: "Reporte generado", patient: "Carlos Rodríguez" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{item.action}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.patient}</p>
                </div>
                <span className="text-xs text-gray-500">{item.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
