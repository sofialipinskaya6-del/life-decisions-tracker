import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '../auth/AuthContext.jsx'
import Mascot from './Mascot.jsx'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">Трекер решений</Link>
          {/* Без входа (экран /login) — только название. */}
          {user && (
            <div className="header-right">
              <nav className="tabs">
                <NavLink to="/" end className="tab">Сегодня</NavLink>
                <NavLink to="/calendar" className="tab">Календарь</NavLink>
              </nav>
              <div className="header-user">
                <span className="header-user-name" title={user.email}>{user.name}</span>
                <Button type="button" variant="outline" size="sm" onClick={logout}>Выйти</Button>
              </div>
            </div>
          )}
        </div>
      </header>
      <main className="app-container main">
        <Outlet />
      </main>
      <Mascot />
    </>
  )
}
