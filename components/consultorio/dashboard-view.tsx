'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Users, FileText, AlertCircle, TrendingUp } from 'lucide-react'

interface DashboardViewProps {
  userRole: string
  userName: string
}

export function DashboardView({ userRole, userName }: DashboardViewProps) {
  const recentConsultations = [
    { id: 1, paciente: 'Juan García', fecha: '2024-01-15', diagnostico: 'Rinitis Alérgica', estado: 'Completada' },
    { id: 2, paciente: 'María López', fecha: '2024-01-15', diagnostico: 'Sinusitis', estado: 'En triaje' },
    { id: 3, paciente: 'Carlos Rodríguez', fecha: '2024-01-14', diagnostico: 'Faringitis', estado: 'Completada' },
  ]

  const diagnosticsData = [
    { name: 'Rinitis', value: 24 },
    { name: 'Sinusitis', value: 18 },
    { name: 'Faringitis', value: 22 },
    { name: 'Otitis', value: 15 },
    { name: 'Otros', value: 12 },
  ]

  const trendData = [
    { fecha: 'Lun', consultas: 8 },
    { fecha: 'Mar', consultas: 12 },
    { fecha: 'Mié', consultas: 10 },
    { fecha: 'Jue', consultas: 15 },
    { fecha: 'Vie', consultas: 18 },
  ]

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-bold">Bienvenido, {userName}</h1>
        <p className="text-muted-foreground">Rol: <Badge>{userRole}</Badge></p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4" />
              Pacientes Hoy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+3 desde ayer</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Diagnósticos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Realizados hoy</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Prioridad Alta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Requieren atención</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Tasa Precisión IA
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">Últimos 30 días</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Diagnósticos Más Frecuentes</CardTitle>
            <CardDescription>Últimos 30 días</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={diagnosticsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tendencia de Consultas</CardTitle>
            <CardDescription>Últimos 5 días</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="consultas" stroke="#0891b2" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Consultations */}
      <Card>
        <CardHeader>
          <CardTitle>Consultas Recientes</CardTitle>
          <CardDescription>Últimas consultas realizadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentConsultations.map((consultation) => (
              <div key={consultation.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{consultation.paciente}</p>
                  <p className="text-sm text-muted-foreground">{consultation.diagnostico}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">{consultation.fecha}</p>
                  <Badge
                    className={
                      consultation.estado === 'Completada'
                        ? 'bg-green-600'
                        : 'bg-blue-600'
                    }
                  >
                    {consultation.estado}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
