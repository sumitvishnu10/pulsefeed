import { useEffect, useState } from 'react'
import { apiRequest, getStoredToken, setStoredToken } from '../api/client.js'
import { AuthContext } from './useAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(getStoredToken())
  )

  useEffect(() => {
    let active = true

    async function loadCurrentUser() {
      const existingToken = getStoredToken()
      if (!existingToken) {
        if (active) setAuthLoading(false)
        return
      }

      try {
        const data = await apiRequest('/auth/me')
        if (active) {
          setUser(data.user)
          setToken(existingToken)
        }
      } catch {
        setStoredToken(null)
        if (active) {
          setUser(null)
          setToken(null)
        }
      } finally {
        if (active) setAuthLoading(false)
      }
    }

    loadCurrentUser()

    return () => {
      active = false
    }
  }, [])

  async function signup(credentials) {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  async function login(credentials) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    setStoredToken(null)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        authLoading,
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
