import { type NextRequest, NextResponse } from "next/server"
import { crearTriaje } from "@/lib/db-queries"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const triageData = await request.json()
    console.log("[v0] Datos recibidos para crear triaje:", triageData)

    const {
      pacienteId,
      asistenteId,
      medicoId,
      presionArterial,
      temperatura,
      frecuenciaCardiaca,
      frecuenciaRespiratoria,
      saturacionOxigeno,
      peso,
      altura,
      observaciones,
      id_paciente,
      id_asistente,
      id_medico,
      presion_arterial,
      frecuencia_cardiaca,
      frecuencia_respiratoria,
      saturacion_oxigeno,
      prioridad: prioridadManual,
    } = triageData

    const patientId = pacienteId || id_paciente
    const assistantId = asistenteId || id_asistente
    let doctorId = medicoId || id_medico

    if (!patientId) {
      return NextResponse.json({ success: false, error: "ID del paciente requerido" }, { status: 400 })
    }

    if (!doctorId) {
      const medicoDefault = await query("SELECT id_medico FROM medico LIMIT 1")
      if (medicoDefault && medicoDefault.length > 0) {
        doctorId = medicoDefault[0].id_medico
        console.log("[v0] Usando médico por defecto:", doctorId)
      }
    }

    const temp = Number.parseFloat(temperatura) || 0
    const hr = Number.parseInt(frecuenciaCardiaca || frecuencia_cardiaca) || 0
    const pa = presionArterial || presion_arterial || "120/80"
    const systolic = Number.parseInt(pa?.split("/")[0] || "120")

    let prioridad = prioridadManual || "leve"

    if (!prioridadManual) {
      if (temp > 38 || temp < 36 || hr > 100 || hr < 60 || systolic > 140 || systolic < 90) {
        prioridad = "moderado"
      }
      if (temp > 39.5 || temp < 35 || hr > 120 || hr < 50 || systolic > 180 || systolic < 70) {
        prioridad = "grave"
      }
    }

    const triaje = await crearTriaje({
      id_paciente: patientId,
      id_medico: doctorId || null,
      id_asistente: assistantId || null,
      presion_arterial: pa,
      temperatura: temp || null,
      frecuencia_cardiaca: hr || null,
      frecuencia_respiratoria: Number.parseInt(frecuenciaRespiratoria || frecuencia_respiratoria || "0") || null,
      peso: Number.parseFloat(peso || "0") || null,
      altura: Number.parseFloat(altura || "0") || null,
      saturacion_oxigeno: Number.parseInt(saturacionOxigeno || saturacion_oxigeno || "0") || null,
      observaciones: observaciones || "Triaje automático",
      prioridad,
    })

    console.log("[v0] Triaje creado exitosamente:", triaje)

    return NextResponse.json(
      {
        success: true,
        triaje,
        triage: triaje,
        prioridad,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Error creating triage:", error)
    return NextResponse.json(
      { success: false, error: "Error al crear triaje: " + (error as Error).message },
      { status: 500 },
    )
  }
}
