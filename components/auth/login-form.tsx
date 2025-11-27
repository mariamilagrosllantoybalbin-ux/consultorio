'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { AlertCircle, LogIn } from 'lucide-react'

interface LoginFormProps {
  onLoginSuccess: (user: any, token: string) => void
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [contraseña, setContraseña] = useState('')
  const [userType, setUserType] = useState('medico')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    if (!email || !contraseña) {
      setError('Email y contraseña requeridos')
      return
    }

    setLoading(true)
    setError('')

    try {
      const loginUserType = userType === 'admin' ? 'administrador' : userType
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contraseña, userType: loginUserType }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Error al iniciar sesión')
        return
      }

      // Store token (in production, use secure cookies)
      localStorage.setItem('authToken', data.token)
      onLoginSuccess(data.user, data.token)
    } catch (err) {
      setError('Error de conexión')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LogIn className="w-5 h-5" />
          Sistema ORL - Diagnóstico
        </CardTitle>
        <CardDescription>Ingrese sus credenciales</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* User Type Selection */}
        <div className="space-y-3">
          <Label className="text-base">Tipo de Usuario</Label>
          <RadioGroup value={userType} onValueChange={setUserType}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="medico" id="medico" />
              <Label htmlFor="medico" className="cursor-pointer font-normal">Médico</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="asistente" id="asistente" />
              <Label htmlFor="asistente" className="cursor-pointer font-normal">Asistente</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="admin" id="admin" />
              <Label htmlFor="admin" className="cursor-pointer font-normal">Administrador</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="doctor@consultorio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={contraseña}
            onChange={(e) => setContraseña(e.target.value)}
            disabled={loading}
            onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
          />
        </div>

        {/* Login Button */}
        <Button
          onClick={handleLogin}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </Button>

        {/* Demo Credentials */}
        <div className="bg-muted p-3 rounded-md text-xs space-y-1">
          <p className="font-semibold">Credenciales de demo:</p>
          <p>Médico: medico@consultorio.com / password</p>
          <p>Asistente: asistente@consultorio.com / password</p>
          <p>Admin: admin@consultorio.com / password</p>
        </div>
      </CardContent>
    </Card>
  )
}
