import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api'

export type Role = 'ADMIN' | 'CLIENT'
type AuthState = { token: string; role: Role } | null
export const AUTH_BYPASS = import.meta.env.VITE_AUTH_BYPASS !== 'false'

const developmentAdmin: AuthState = { token: '', role: 'ADMIN' }

const AuthContext = createContext<{
  auth: AuthState
  login: (reference: string, password: string) => Promise<Role>
  logout: () => void
} | null>(null)

function readAuth(): AuthState {
  const token = localStorage.getItem('billing-token')
  const role = localStorage.getItem('billing-role') as Role | null
  if (token && (role === 'ADMIN' || role === 'CLIENT')) return { token, role }
  return AUTH_BYPASS ? developmentAdmin : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(readAuth)
  useEffect(() => {
    const expire = () => setAuth(AUTH_BYPASS ? developmentAdmin : null)
    window.addEventListener('billing-auth-expired', expire)
    return () => window.removeEventListener('billing-auth-expired', expire)
  }, [])
  const value = useMemo(() => ({
    auth,
    login: async (reference: string, password: string) => {
      const { data } = await api.post<{ token: string; role: Role }>('/auth/login', { reference, password })
      localStorage.setItem('billing-token', data.token)
      localStorage.setItem('billing-role', data.role)
      setAuth(data)
      return data.role
    },
    logout: () => {
      localStorage.removeItem('billing-token')
      localStorage.removeItem('billing-role')
      setAuth(AUTH_BYPASS ? developmentAdmin : null)
    },
  }), [auth])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
