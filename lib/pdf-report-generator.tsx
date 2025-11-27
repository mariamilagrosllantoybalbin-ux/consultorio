// Generador de reportes PDF profesionales para diagnóstico médico ORL

export interface DiagnosisReport {
  patientData: {
    nombre: string
    dni: string
    edad: number
    sexo: string
    antecedentes: string
  }
  triageData: {
    presionArterial: string
    temperatura: number
    saturacionOxigeno: number
    pulso: number
    peso: number
    talla: number
    imc: number
  }
  diagnosis: {
    diagnosis: string
    confidence: number
    riskLevel: string
  }
  recommendations: string[]
  medicCredit: string
  medicalNotes: string
  digitalSignature?: string
  reportDate: string
  reportId: string
}

// En producción, usar librería como jsPDF o PDFKit
export function generateReportHTML(report: DiagnosisReport): string {
  const date = new Date(report.reportDate).toLocaleDateString("es-ES")

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Reporte Diagnóstico Médico ORL</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Arial', sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 3px solid #0066cc; padding-bottom: 20px; margin-bottom: 20px; }
        .header h1 { color: #0066cc; font-size: 28px; margin-bottom: 5px; }
        .header p { color: #666; font-size: 12px; }
        .report-id { text-align: right; font-size: 11px; color: #999; margin-bottom: 20px; }
        .section { margin-bottom: 25px; page-break-inside: avoid; }
        .section-title { background-color: #0066cc; color: white; padding: 10px 15px; font-size: 14px; font-weight: bold; margin-bottom: 15px; }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 10px; }
        .field { }
        .field-label { font-weight: bold; color: #0066cc; font-size: 12px; }
        .field-value { font-size: 13px; margin-top: 3px; }
        .diagnosis-box { background-color: #f0f7ff; border-left: 4px solid #0066cc; padding: 15px; margin: 10px 0; }
        .diagnosis-box h3 { color: #0066cc; margin-bottom: 8px; }
        .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 10px 0; }
        .metric { background-color: #e6f2ff; padding: 10px; border-radius: 5px; text-align: center; }
        .metric-value { font-size: 18px; font-weight: bold; color: #0066cc; }
        .metric-label { font-size: 11px; color: #666; }
        .recommendations { list-style-type: none; }
        .recommendations li { background-color: #f5f5f5; padding: 8px 12px; margin: 5px 0; border-left: 3px solid #00b366; }
        .signature-area { margin-top: 40px; padding-top: 20px; border-top: 2px solid #ccc; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
        .signature-block { text-align: center; }
        .signature-line { border-top: 2px solid #333; margin-bottom: 5px; margin-top: 30px; }
        .signature-text { font-size: 12px; color: #333; }
        .footer { text-align: center; font-size: 10px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; margin-top: 20px; }
        .risk-high { background-color: #fff3f3; border-left-color: #d32f2f; }
        .risk-medium { background-color: #fffbf0; border-left-color: #f57c00; }
        .risk-low { background-color: #f1f8f6; border-left-color: #00897b; }
        @media print { body { margin: 0; padding: 0; } }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="report-id">Reporte ID: ${report.reportId}</div>
        
        <div class="header">
          <h1>Centro Médico ORL - Huancayo</h1>
          <p>Sistema de Diagnóstico Asistido por Inteligencia Artificial</p>
        </div>

        <!-- Datos del Paciente -->
        <div class="section">
          <div class="section-title">Información del Paciente</div>
          <div class="row">
            <div class="field">
              <div class="field-label">Nombre</div>
              <div class="field-value">${report.patientData.nombre}</div>
            </div>
            <div class="field">
              <div class="field-label">DNI</div>
              <div class="field-value">${report.patientData.dni}</div>
            </div>
          </div>
          <div class="row">
            <div class="field">
              <div class="field-label">Edad</div>
              <div class="field-value">${report.patientData.edad} años</div>
            </div>
            <div class="field">
              <div class="field-label">Sexo</div>
              <div class="field-value">${report.patientData.sexo === "M" ? "Masculino" : "Femenino"}</div>
            </div>
          </div>
          <div class="field">
            <div class="field-label">Antecedentes Médicos</div>
            <div class="field-value">${report.patientData.antecedentes || "Sin antecedentes relevantes"}</div>
          </div>
        </div>

        <!-- Signos Vitales -->
        <div class="section">
          <div class="section-title">Signos Vitales y Triaje</div>
          <div class="row">
            <div class="field">
              <div class="field-label">Presión Arterial</div>
              <div class="field-value">${report.triageData.presionArterial} mmHg</div>
            </div>
            <div class="field">
              <div class="field-label">Temperatura</div>
              <div class="field-value">${report.triageData.temperatura.toFixed(1)}°C</div>
            </div>
          </div>
          <div class="row">
            <div class="field">
              <div class="field-label">Saturación de O2</div>
              <div class="field-value">${report.triageData.saturacionOxigeno.toFixed(0)}%</div>
            </div>
            <div class="field">
              <div class="field-label">Pulso</div>
              <div class="field-value">${report.triageData.pulso.toFixed(0)} bpm</div>
            </div>
          </div>
          <div class="row">
            <div class="field">
              <div class="field-label">IMC</div>
              <div class="field-value">${report.triageData.imc.toFixed(1)} kg/m²</div>
            </div>
            <div class="field">
              <div class="field-label">Peso / Talla</div>
              <div class="field-value">${report.triageData.peso.toFixed(1)} kg / ${report.triageData.talla} cm</div>
            </div>
          </div>
        </div>

        <!-- Diagnóstico -->
        <div class="section">
          <div class="section-title">Diagnóstico Asistido por IA</div>
          <div class="diagnosis-box ${report.diagnosis.riskLevel === "Alto" ? "risk-high" : report.diagnosis.riskLevel === "Medio" ? "risk-medium" : "risk-low"}">
            <h3>${report.diagnosis.diagnosis}</h3>
            <div class="metrics">
              <div class="metric">
                <div class="metric-value">${report.diagnosis.confidence}%</div>
                <div class="metric-label">Confianza</div>
              </div>
              <div class="metric">
                <div class="metric-value">${report.diagnosis.riskLevel}</div>
                <div class="metric-label">Riesgo Complicación</div>
              </div>
              <div class="metric">
                <div class="metric-value">IA</div>
                <div class="metric-label">Modelo Híbrido</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recomendaciones -->
        <div class="section">
          <div class="section-title">Recomendaciones de Tratamiento</div>
          <ul class="recommendations">
            ${report.recommendations.map((r) => `<li>${r}</li>`).join("")}
          </ul>
        </div>

        <!-- Notas Médicas -->
        <div class="section">
          <div class="section-title">Notas Médicas y Observaciones</div>
          <p>${report.medicalNotes || "Sin observaciones adicionales"}</p>
        </div>

        <!-- Firma Digital -->
        <div class="signature-area">
          <div class="signature-block">
            <div class="signature-line"></div>
            <div class="signature-text">
              <strong>Médico Responsable</strong><br>
              ${report.medicCredit}<br>
              <small>Firma y Cédula Profesional</small>
            </div>
          </div>
          <div class="signature-block">
            <div class="signature-line"></div>
            <div class="signature-text">
              <strong>Firma Digital</strong><br>
              ${report.digitalSignature ? `Validado: ${report.digitalSignature}` : "Pendiente de firma"}<br>
              <small>Timestamp: ${date}</small>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p>Este documento fue generado automáticamente por el Sistema ORL de Diagnóstico Asistido por IA.</p>
          <p>Centro Médico ORL, Huancayo - ${date} - Reporte confidencial</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function exportReportToPDF(html: string, fileName: string) {
  // Simulación: En producción usar jsPDF o similar
  const printWindow = window.open("", "", "width=800,height=600")
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.print()
  }
}

export function generateReportId(): string {
  const date = new Date()
  const timestamp = date.getTime().toString().slice(-6)
  const random = Math.random().toString(36).substring(7).toUpperCase()
  return `RPT-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, "0")}${date.getDate().toString().padStart(2, "0")}-${timestamp}-${random}`
}
