import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('genzpath_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('genzpath_token') || null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      localStorage.setItem('genzpath_token', token)
    } else {
      delete axios.defaults.headers.common['Authorization']
      localStorage.removeItem('genzpath_token')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('genzpath_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('genzpath_user')
    }
  }, [user])

  // Verify token on initial load if present
  useEffect(() => {
    if (token) {
      setLoading(true)
      axios.get('/api/auth/me')
        .then(r => setUser(r.data))
        .catch(() => {
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    }
  }, [])

  async function login(email, password) {
    const res = await axios.post('/api/auth/login', { email, password })
    setToken(res.data.token)
    setUser(res.data.user)
    return res.data.user
  }

  async function register(payload) {
    const res = await axios.post('/api/auth/register', payload)
    setToken(res.data.token)
    setUser(res.data.user)
    return res.data.user
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
