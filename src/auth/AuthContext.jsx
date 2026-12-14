// Mock-авторизация: пользователь берётся из сессии в localStorage (src/storage/usersRepo.js).
// Репозиторий решений получает userId отсюда: каждый пользователь видит только свои записи.
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { usersRepo } from '../storage/usersRepo.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Сессия читается сразу, синхронно, — после перезагрузки страница входа не мелькает.
  // loggedOut: пользователь только что вышел — тогда /login открывается без возврата на прежнюю страницу.
  const [state, setState] = useState(() => ({ user: usersRepo.getSessionUser(), loggedOut: false }))

  const login = useCallback(async (credentials) => {
    const user = await usersRepo.login(credentials)
    setState({ user, loggedOut: false })
  }, [])

  const register = useCallback(async (data) => {
    const user = await usersRepo.register(data)
    setState({ user, loggedOut: false })
  }, [])

  const logout = useCallback(() => {
    usersRepo.logout()
    setState({ user: null, loggedOut: true })
  }, [])

  const value = useMemo(() => ({ ...state, login, register, logout }), [state, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider')
  return ctx
}
