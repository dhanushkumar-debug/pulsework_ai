import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Image, LayoutDashboard, LogOut, Menu, PlusCircle, Sparkles, User, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { Button } from './ui'
import { NotificationCenter } from './NotificationCenter'

function navLinkClass({ isActive }) {
  return `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive
      ? 'bg-violet-50 text-violet-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`
}

export function Layout() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [openMenuLocation, setOpenMenuLocation] = useState(null)
  const currentLocationKey = `${location.pathname}${location.hash}`
  const mobileMenuOpen = openMenuLocation === currentLocationKey

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1)
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  function handleLogout() {
    setOpenMenuLocation(null)
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <nav
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5"
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-900"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-violet-600 text-white shadow-sm">
              <Sparkles size={16} aria-hidden="true" />
            </span>
            <span>PulseWorks-AI</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/features" className={navLinkClass}>
              Features
            </NavLink>
            <NavLink to="/dashboard" className={navLinkClass}>
              <LayoutDashboard size={15} aria-hidden="true" />
              Dashboard
            </NavLink>
            <NavLink to="/create-task" className={navLinkClass}>
              <PlusCircle size={15} aria-hidden="true" />
              Create Task
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/assistant" className={navLinkClass}>
                <Sparkles size={15} aria-hidden="true" />
                AI Assistant
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/photos" className={navLinkClass}>
                <Image size={15} aria-hidden="true" />
                Photos
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/profile" className={navLinkClass}>
                <User size={15} aria-hidden="true" />
                Profile
              </NavLink>
            )}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600">
                  Hi, <span className="font-medium text-slate-900">{user?.fullName || user?.email}</span>
                </span>
                <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut size={15} aria-hidden="true" />
                  Log out
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Log in
                </NavLink>
                <Button asChild size="sm">
                  <Link to="/register">Register</Link>
                </Button>
              </>
            )}
          </div>

          {isAuthenticated && <NotificationCenter />}

          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() =>
              setOpenMenuLocation((prev) =>
                prev === currentLocationKey ? null : currentLocationKey,
              )
            }
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-1.5">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/features" className={navLinkClass}>
                Features
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard size={15} aria-hidden="true" />
                Dashboard
              </NavLink>
              <NavLink to="/create-task" className={navLinkClass}>
                <PlusCircle size={15} aria-hidden="true" />
                Create Task
              </NavLink>
              {isAuthenticated ? (
                <>
                  <NavLink to="/assistant" className={navLinkClass}>
                    <Sparkles size={15} aria-hidden="true" />
                    AI Assistant
                  </NavLink>
                  <NavLink to="/photos" className={navLinkClass}>
                    <Image size={15} aria-hidden="true" />
                    Photos
                  </NavLink>
                  <NavLink to="/profile" className={navLinkClass}>
                    <User size={15} aria-hidden="true" />
                    Profile
                  </NavLink>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-600">{user?.fullName || user?.email}</span>
                    <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
                      <LogOut size={15} aria-hidden="true" />
                      Log out
                    </Button>
                  </div>
                </>
              ) : (
                <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to="/login">Log in</Link>
                  </Button>
                  <Button asChild size="sm" className="flex-1">
                    <Link to="/register">Register</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white px-5 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PulseWorks-AI. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link className="hover:text-violet-700" to="/">
              Home
            </Link>
            <Link className="hover:text-violet-700" to="/features">
              Features
            </Link>
            {isAuthenticated ? (
              <>
                <Link className="hover:text-violet-700" to="/dashboard">
                  Dashboard
                </Link>
                <Link className="hover:text-violet-700" to="/create-task">
                  Create Task
                </Link>
                <Link className="hover:text-violet-700" to="/assistant">
                  AI Assistant
                </Link>
                <Link className="hover:text-violet-700" to="/photos">
                  Photos
                </Link>
                <Link className="hover:text-violet-700" to="/profile">
                  Profile
                </Link>
              </>
            ) : (
              <>
                <Link className="hover:text-violet-700" to="/login">
                  Log in
                </Link>
                <Link className="hover:text-violet-700" to="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
