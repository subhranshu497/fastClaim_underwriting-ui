import { createContext, useContext, useMemo } from 'react'
import { useAuth0 } from '@auth0/auth0-react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { user, isAuthenticated, isLoading, loginWithRedirect, logout: auth0Logout } = useAuth0()

  function login(returnTo) {
    return loginWithRedirect({ appState: { returnTo } })
  }

  function logout() {
    auth0Logout({ logoutParams: { returnTo: window.location.origin } })
  }

  const value = useMemo(
    () => ({ user, isAuthenticated, isInitializing: isLoading, login, logout }),
    [user, isAuthenticated, isLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}