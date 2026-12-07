import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEMO_TOKEN, getCurrentUser } from '../lib/api'
import { AuthContext } from './useAuth'

const AUTH_TOKEN_KEY = 'pulseworks-auth-token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(AUTH_TOKEN_KEY) || '')
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (!token || user) {
      return
    }

    let active = true

    getCurrentUser(token)
      .then((data) => {
        if (active) {
          setUser(data.user)
        }
      })
      .catch(() => {
        if (active) {
          window.localStorage.removeItem(AUTH_TOKEN_KEY)
          setToken('')
          setUser(null)
        }
      })

    return () => {
      active = false
    }
  }, [token, user])

  const login = useCallback((nextToken, nextUser) => {
    window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const loginDemo = useCallback(() => {
    const demoUser = {
      id: 'demo-user',
      fullName: 'Demo Workspace User',
      email: 'demo@pulseworks.ai',
      role: 'employee',
      isDemo: true,
    }
    window.localStorage.setItem(AUTH_TOKEN_KEY, DEMO_TOKEN)
    setToken(DEMO_TOKEN)
    setUser(demoUser)
  }, [])

  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken('')
    setUser(null)
  }, [])

  const isRestoring = Boolean(token && !user)
  const isAuthenticated = Boolean(token && user)

  const value = useMemo(
    () => ({
      token,
      user,
      isRestoring,
      isAuthenticated,
      login,
      loginDemo,
      logout,
    }),
    [token, user, isRestoring, isAuthenticated, login, loginDemo, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
