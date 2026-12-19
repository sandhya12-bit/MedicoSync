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

    api
      .get('/auth/user')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('medicosync_token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    localStorage.setItem('medicosync_token', data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    localStorage.setItem('medicosync_token', data.token)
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

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
