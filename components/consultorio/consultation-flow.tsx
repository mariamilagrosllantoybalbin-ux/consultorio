'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PatientValidation } from '@/components/patients/patient-validation'
import { VitalSignsForm } from '@/components/triage/vital-signs-form'
import { MLDiagnosisPanel } from '@/components/diagnosis/ml-diagnosis-panel'
import { TestSelector } from '@/components/tests/test-selector'
import { FileUploader } from '@/components/tests/file-uploader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react'

interface ConsultationFlowProps {
  userName: string
  userRole: string
  userID: number
}

export function ConsultationFlow({ userName, userRole, userID }: ConsultationFlowProps) {
  const [currentStep, setCurrentStep] = useState('patient')
  const [patientData, setPatientData] = useState(null)
  const [triageData, setTriageData] = useState(null)
  const [selectedTests, setSelectedTests] = useState<any[]>([])
  const [diagnosisData, setDiagnosisData] = useState(null)

  const steps = [
    { id: 'patient', label: 'Validación Paciente', complete: !!patientData },
    { id: 'triage', label: 'Triaje', complete: !!triageData },
    { id: 'diagnosis', label: 'Diagnóstico', complete: !!diagnosisData },
    { id: 'tests', label: 'Pruebas y Archivos', complete: selectedTests.length > 0 },
  ]

  const getStepStatus = (stepId: string) => {
    const step = steps.find(s => s.id === stepId)
    if (!step) return 'pending'
    if (step.complete) return 'complete'
    if (currentStep === stepId) return 'active'
    return 'pending'
  }

  const handlePatientFound = (data: any) => {
    setPatientData(data)
    setCurrentStep('triage')
  }

  const handleTriageCreated = (data: any) => {
    setTriageData(data)
    setCurrentStep('diagnosis')
  }

  const handleDiagnosisConfirmed = (data: any) => {
    setDiagnosisData(data)
    setCurrentStep('tests')
  }

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <Card>
        <CardHeader>
          <CardTitle>Flujo de Consulta</CardTitle>
          <CardDescription>Progreso de la consulta médica</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                    getStepStatus(step.id) === 'complete'
                      ? 'bg-green-600 text-white'
                      : getStepStatus(step.id) === 'active'
                      ? 'bg-blue-600 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {getStepStatus(step.id) === 'complete' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    index + 1
                  )}
                </div>
                <p className="text-xs font-medium text-center">{step.label}</p>
                {index < steps.length - 1 && (
                  <div
                    className={`h-1 w-full mt-2 ${
                      getStepStatus(step.id) === 'complete' ? 'bg-green-600' : 'bg-muted'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Step Content */}
      <Tabs value={currentStep} onValueChange={setCurrentStep} className="w-full">
        {/* Patient Validation Tab */}
        <TabsContent value="patient" className="space-y-4">
          <PatientValidation
            onPatientFound={handlePatientFound}
            onNewPatient={() => {
              console.log('New patient form would open here')
            }}
          />
        </TabsContent>

        {/* Triage Tab */}
        <TabsContent value="triage" className="space-y-4">
          {patientData && (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Paciente: <strong>{patientData.paciente.nombre} {patientData.paciente.apellido}</strong>
                  <br />
                  DNI: {patientData.paciente.dni}
                </AlertDescription>
              </Alert>
              <VitalSignsForm
                pacienteId={patientData.paciente.id}
                asistenteId={userID}
                onTriageCreated={handleTriageCreated}
                onCancel={() => setCurrentStep('patient')}
              />
            </div>
          )}
        </TabsContent>

        {/* Diagnosis Tab */}
        <TabsContent value="diagnosis" className="space-y-4">
          {patientData && triageData && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen del Triaje</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Temperatura</p>
                      <p className="text-lg font-semibold">{triageData.triaje.temperatura}°C</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Frecuencia Cardíaca</p>
                      <p className="text-lg font-semibold">{triageData.triaje.frecuencia_cardiaca} lpm</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Presión Arterial</p>
                      <p className="text-lg font-semibold">{triageData.triaje.presion_arterial}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Prioridad</p>
                      <Badge
                        className={
                          triageData.prioridad === 'grave'
                            ? 'bg-red-600'
                            : triageData.prioridad === 'moderado'
                            ? 'bg-yellow-600'
                            : 'bg-green-600'
                        }
                      >
                        {triageData.prioridad}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <MLDiagnosisPanel
                pacienteId={patientData.paciente.id}
                medicoId={userID}
                onDiagnosisConfirmed={handleDiagnosisConfirmed}
              />
            </div>
          )}
        </TabsContent>

        {/* Tests & Files Tab */}
        <TabsContent value="tests" className="space-y-4">
          {patientData && (
            <div className="space-y-4">
              <TestSelector
                onTestsSelected={(tests) => {
                  setSelectedTests(tests)
                }}
              />
              <FileUploader
                pacienteId={patientData.paciente.id}
                cargadoPor={userID}
                onFileUploaded={(file) => {
                  console.log('File uploaded:', file)
                }}
              />

              {/* Final Summary */}
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    Resumen de Consulta
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm">
                    <strong>Paciente:</strong> {patientData.paciente.nombre} {patientData.paciente.apellido}
                  </p>
                  {diagnosisData && (
                    <p className="text-sm">
                      <strong>Diagnóstico:</strong> {diagnosisData.diagnostico_principal}
                    </p>
                  )}
                  <p className="text-sm">
                    <strong>Pruebas:</strong> {selectedTests.length} seleccionadas
                  </p>
                  <p className="text-sm text-muted-foreground mt-4">
                    La consulta ha sido registrada correctamente en el sistema.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
