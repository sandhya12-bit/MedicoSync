import { useEffect, useMemo, useState } from 'react'
import api from './api'
import AuthContext from './authContextInstance'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('medicosync_token')))

  useEffect(() => {
    const token = localStorage.getItem('medicosync_token')
    if (!token) {
      return
    }

    api.get('/auth/user')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('medicosync_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const expireSession = () => {
      localStorage.removeItem('medicosync_token')
      setUser(null)
      setLoading(false)
    }
    window.addEventListener('medicosync:session-expired', expireSession)
    return () => window.removeEventListener('medicosync:session-expired', expireSession)
  }, [])

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    if (data.token) localStorage.setItem('medicosync_token', data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    if (data.token) localStorage.setItem('medicosync_token', data.token)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      localStorage.removeItem('medicosync_token')
      setUser(null)
    }
  }

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
