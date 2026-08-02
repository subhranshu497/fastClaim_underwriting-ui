import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { login as loginRequest } from '../api/authApi'

const AuthContext = createContext(null)
const STORAGE_KEY = 'fastclaim.session'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsInitializing(false)
  }, [])

  async function login(credentials) {
    const loggedInUser = await loginRequest(credentials)
    setUser(loggedInUser)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser))
    return loggedInUser
  }

  function logout() {
    setUser(null)
    window.localStorage.removeItem(STORAGE_KEY)
  }

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isInitializing, login, logout }),
    [user, isInitializing]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}