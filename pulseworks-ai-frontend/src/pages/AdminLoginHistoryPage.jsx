import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { History, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, CardContent } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { fetchLoginAudit } from '../lib/api'

function formatDateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function AdminLoginHistoryPage() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [result, setResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user?.role !== 'admin') return

    let active = true
    setIsLoading(true)
    setErrorMessage('')

    fetchLoginAudit(token, page)
      .then((data) => {
        if (active) setResult(data)
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }
        setErrorMessage(error.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [token, page, refreshKey, user?.role, logout, navigate])

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  const totalPages = Math.max(1, Math.ceil((result?.total || 0) / (result?.pageSize || 100)))

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-violet-700">Administrator</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight">
              <History size={22} aria-hidden="true" />
              Login history
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Successful and failed sign-in attempts from the last 30 days.
              Passwords and tokens are never recorded.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRefreshKey((key) => key + 1)}
            disabled={isLoading}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Refresh
          </Button>
        </div>

        <Card className="mt-6 overflow-hidden">
          <CardContent className="pt-6">
            {errorMessage && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {errorMessage}
              </p>
            )}

            {isLoading ? (
              <p className="py-10 text-center text-sm text-slate-600">Loading login history...</p>
            ) : errorMessage ? null : result?.logs.length ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Employee</th>
                        <th className="px-4 py-3 font-medium">Result</th>
                        <th className="px-4 py-3 font-medium">Date and time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.logs.map((log) => (
                        <tr key={log.id}>
                          <td className="px-4 py-4">
                            <p className="font-medium text-slate-900">
                              {log.fullName || log.email || 'Unknown account'}
                            </p>
                            {log.fullName && (
                              <p className="mt-1 text-slate-500">{log.email}</p>
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <Badge
                              className={
                                log.outcome === 'success'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-700'
                              }
                            >
                              {log.outcome === 'success' ? 'Successful' : 'Failed'}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 text-slate-600">
                            {formatDateTime(log.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-600">
                  <span>{result.total} {result.total === 1 ? 'record' : 'records'}</span>
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((current) => current - 1)}
                      disabled={page <= 1}
                    >
                      Newer
                    </Button>
                    <span>
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((current) => current + 1)}
                      disabled={page >= totalPages}
                    >
                      Older
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <p className="py-10 text-center text-sm text-slate-600">
                No login attempts have been recorded in the last 30 days.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
