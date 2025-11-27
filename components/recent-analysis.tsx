import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Eye } from "lucide-react"

const recentAnalyses = [
  {
    id: 1,
    patient: "María González",
    diagnosis: "Otitis Media",
    confidence: 94.2,
    time: "10:30 AM",
    severity: "medium" as const,
  },
  {
    id: 2,
    patient: "Carlos Ruiz",
    diagnosis: "Sinusitis Aguda",
    confidence: 87.5,
    time: "09:15 AM",
    severity: "high" as const,
  },
  {
    id: 3,
    patient: "Ana López",
    diagnosis: "Faringitis",
    confidence: 91.8,
    time: "08:45 AM",
    severity: "low" as const,
  },
]

export function RecentAnalysis() {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-secondary"
      case "medium":
        return "bg-yellow-500"
      case "high":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Análisis Recientes</CardTitle>
        <CardDescription>Últimos diagnósticos realizados con IA</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentAnalyses.map((analysis) => (
          <div key={analysis.id} className="p-3 border rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">{analysis.patient}</h4>
              <Badge className={getSeverityColor(analysis.severity)} variant="secondary">
                {analysis.severity === "low" && "Leve"}
                {analysis.severity === "medium" && "Moderado"}
                {analysis.severity === "high" && "Severo"}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground">{analysis.diagnosis}</p>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-3 h-3" />
                {analysis.time}
              </div>
              <span className="font-medium text-secondary">{analysis.confidence}% confianza</span>
            </div>

            <Button variant="outline" size="sm" className="w-full bg-transparent">
              <Eye className="w-3 h-3 mr-1" />
              Ver Detalles
            </Button>
          </div>
        ))}

        <Button variant="ghost" className="w-full text-primary">
          Ver Todos los Análisis
        </Button>
      </CardContent>
    </Card>
  )
}
