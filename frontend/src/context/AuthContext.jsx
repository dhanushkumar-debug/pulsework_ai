import { useCallback, useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import { API_BASE_URL, DEMO_TOKEN, getCurrentUser } from '../lib/api'
import { AuthContext } from './useAuth'

const AUTH_TOKEN_KEY = 'pulseworks-auth-token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(AUTH_TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [socket, setSocket] = useState(null)
  const [realtimeStatus, setRealtimeStatus] = useState('disconnected')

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

  useEffect(() => {
    if (!token || !user || user.isDemo) {
      return
    }

    const connection = io(API_BASE_URL, {
      auth: { token },
      autoConnect: false,
      reconnection: true,
    })
    const onConnect = () => {
      setSocket(connection)
      setRealtimeStatus('connected')
      connection.emit('join_team')
    }
    const onDisconnect = () => {
      setSocket(connection)
      setRealtimeStatus('disconnected')
    }
    const onConnectError = () => {
      setSocket(connection)
      setRealtimeStatus('disconnected')
    }

    connection.on('connect', onConnect)
    connection.on('disconnect', onDisconnect)
    connection.on('connect_error', onConnectError)
    connection.connect()

    return () => {
      connection.off('connect', onConnect)
      connection.off('disconnect', onDisconnect)
      connection.off('connect_error', onConnectError)
      connection.disconnect()
      setSocket((current) => (current === connection ? null : current))
      setRealtimeStatus('disconnected')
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
  const connectionStatus =
    token && user && !user.isDemo && !socket && realtimeStatus === 'disconnected'
      ? 'connecting'
      : realtimeStatus

  const value = useMemo(
    () => ({
      token,
      user,
      socket,
      realtimeStatus: connectionStatus,
      isRestoring,
      isAuthenticated,
      login,
      loginDemo,
      logout,
    }),
    [token, user, socket, connectionStatus, isRestoring, isAuthenticated, login, loginDemo, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
