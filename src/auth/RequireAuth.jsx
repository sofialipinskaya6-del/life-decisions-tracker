import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

/**
 * Защита маршрутов: без входа — на /login. Исходный адрес передаётся в state.from,
 * чтобы после входа вернуться туда же (кроме случая, когда пользователь сам нажал «Выйти»).
 */
export default function RequireAuth() {
  const { user, loggedOut } = useAuth()
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={loggedOut ? null : { from: location }} />
  }
  return <Outlet />
}
