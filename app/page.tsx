'use client'

import { useState, useEffect } from 'react'
import { LoginForm } from '@/components/auth/login-form'
import { DashboardLayout } from '@/components/dashboard-layout'

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [token, setToken] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user has valid token from localStorage
    const savedToken = localStorage.getItem('authToken')
    const savedUser = localStorage.getItem('authUser')

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
      setIsAuthenticated(true)
    }
    setLoading(false)
  }, [])

  const handleLoginSuccess = (userData: any, authToken: string) => {
    setUser(userData)
    setToken(authToken)
    setIsAuthenticated(true)
    localStorage.setItem('authToken', authToken)
    localStorage.setItem('authUser', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setUser(null)
    setToken('')
    localStorage.removeItem('authToken')
    localStorage.removeItem('authUser')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-muted-foreground">Cargando...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-muted/50 p-4">
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      </div>
    )
  }

  return <DashboardLayout role={user?.tipo} userName={user?.nombre} onLogout={handleLogout} token={token} />
}
