import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function PublicOnlyRoute() {
  const { isAuthenticated, isRestoring } = useAuth()

  if (isRestoring) {
    return (
      <div className="grid min-h-[60vh] place-items-center px-4 text-sm text-slate-600">
        Restoring your session...
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
