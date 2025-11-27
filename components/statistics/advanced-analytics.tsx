"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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
import { TrendingUp } from "lucide-react"

export function AdvancedAnalytics() {
  const diagnosisTrend = [
    { mes: "Nov", casos: 145, concordancia: 92 },
    { mes: "Dic", casos: 178, concordancia: 93 },
    { mes: "Ene", casos: 192, concordancia: 94 },
    { mes: "Feb", casos: 215, concordancia: 95 },
  ]

  const pathologyDistribution = [
    { name: "Otitis", value: 35, fill: "#3b82f6" },
    { name: "Sinusitis", value: 28, fill: "#10b981" },
    { name: "Laringitis", value: 18, fill: "#f59e0b" },
    { name: "Faringitis", value: 14, fill: "#ef4444" },
    { name: "Otros", value: 5, fill: "#8b5cf6" },
  ]

  const ageGroupDistribution = [
    { grupo: "0-12", pacientes: 45 },
    { grupo: "13-25", pacientes: 38 },
    { grupo: "26-40", pacientes: 52 },
    { grupo: "41-60", pacientes: 48 },
    { grupo: "60+", pacientes: 32 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Análisis Avanzado y Estadísticas</h2>
        <p className="text-muted-foreground">Métricas e insights del sistema de diagnóstico IA</p>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">CASOS DIAGNOSTICADOS</p>
            <p className="text-3xl font-bold text-primary">645</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +12% este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">CONCORDANCIA IA-MÉDICO</p>
            <p className="text-3xl font-bold text-green-600">94.2%</p>
            <p className="text-xs text-muted-foreground mt-2">De 645 casos validados</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">PRECISIÓN PROMEDIO</p>
            <p className="text-3xl font-bold text-blue-600">93.8%</p>
            <p className="text-xs text-muted-foreground mt-2">Sobre 8 patologías</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground mb-2">TIEMPO PROMEDIO</p>
            <p className="text-3xl font-bold text-purple-600">0.87s</p>
            <p className="text-xs text-muted-foreground mt-2">Por análisis</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tendencia de Casos Mensual</CardTitle>
            <CardDescription>Casos diagnosticados y tasa de concordancia</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={diagnosisTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mes" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="casos" stroke="#3b82f6" name="Casos" />
                <Line type="monotone" dataKey="concordancia" stroke="#10b981" name="Concordancia %" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribución por Patología</CardTitle>
            <CardDescription>Porcentaje de casos por tipo de diagnóstico</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pathologyDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pathologyDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Distribución por edad */}
      <Card>
        <CardHeader>
          <CardTitle>Distribución de Pacientes por Grupo Etario</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ageGroupDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="grupo" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="pacientes" fill="#0891b2" name="Pacientes" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
