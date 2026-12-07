import { Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Mail, PlusCircle, ShieldCheck, User } from 'lucide-react'
import { Button, Card, CardContent, CardHeader } from '../components/ui'
import { useAuth } from '../context/useAuth'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader className="border-b border-slate-100">
            <div className="flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <User size={22} aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Account Profile</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage your PulseWorks-AI workspace identity and quick links.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Full name
                </p>
                <p className="mt-1 font-medium text-slate-900">{user?.fullName || 'Workspace User'}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Email address
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-slate-900">
                  <Mail size={14} className="text-slate-400" aria-hidden="true" />
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Active authenticated session</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to="/dashboard">
                    <LayoutDashboard size={15} aria-hidden="true" />
                    Dashboard
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/create-task">
                    <PlusCircle size={15} aria-hidden="true" />
                    Create Task
                  </Link>
                </Button>
              </div>

              <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" />
                Log out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
