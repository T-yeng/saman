import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const ADMIN_KEY = 'saman-admin-auth'
const DEFAULT_PASSWORD = 'saman2026'

export const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem(ADMIN_KEY) === 'true'
  })

  const login = useCallback((password) => {
    if (password === DEFAULT_PASSWORD) {
      setIsAdmin(true)
      sessionStorage.setItem(ADMIN_KEY, 'true')
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setIsAdmin(false)
    sessionStorage.removeItem(ADMIN_KEY)
  }, [])

  return (
    <AdminContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  return useContext(AdminContext)
}
