import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export function verifyToken(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.slice(7)
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dev-secret-change-in-production'
    )

    return decoded
  } catch (error) {
    return null
  }
}

export function requireAuth(roles?: string[]) {
  return (handler: Function) => {
    return async (request: NextRequest) => {
      const user = verifyToken(request)

      if (!user) {
        return NextResponse.json(
          { error: 'No autorizado' },
          { status: 401 }
        )
      }

      if (roles && !roles.includes((user as any).tipo)) {
        return NextResponse.json(
          { error: 'Acceso denegado' },
          { status: 403 }
        )
      }

      return handler(request, user)
    }
  }
}
