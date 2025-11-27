"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"

const data = [
  { name: "Otitis Media", value: 45, color: "#164e63" },
  { name: "Sinusitis", value: 32, color: "#10b981" },
  { name: "Faringitis", value: 28, color: "#059669" },
  { name: "Laringitis", value: 18, color: "#0891b2" },
  { name: "Rinitis", value: 15, color: "#475569" },
]

export function DiagnosisChart() {
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ecfeff" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#475569" />
          <YAxis tick={{ fontSize: 12 }} stroke="#475569" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #ecfeff",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="value" fill="#164e63" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
