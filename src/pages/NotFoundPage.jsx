import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button, Card, CardContent, CardHeader } from '../components/ui'
import { useAuth } from '../context/useAuth'

export function NotFoundPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="grid min-h-[calc(100vh-8.5rem)] place-items-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <span className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-violet-100 text-violet-700">
            <Compass size={22} aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-violet-700">404 — Page not found</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            We couldn&apos;t find that route
          </h1>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-slate-600">
            The page you requested does not exist or may have moved. Use the links below to return
            to PulseWorks-AI.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft size={15} aria-hidden="true" />
                Landing Page
              </Link>
            </Button>
            <Button asChild>
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>
                {isAuthenticated ? 'Go to Dashboard' : 'Log in'}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
