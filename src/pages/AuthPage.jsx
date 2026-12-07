import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LockKeyhole, Mail } from 'lucide-react'
import { Button, Card, CardHeader, Input, Label } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { loginUser, registerUser } from '../lib/api'

export function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login, loginDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectPath = location.state?.from?.pathname || '/dashboard'
  const redirectedFromProtected = Boolean(location.state?.from)

  function handleDemoAccess() {
    loginDemo()
    navigate(redirectPath, { replace: true })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFeedback('')
    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get('fullName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (isRegister && password !== confirmPassword) {
      setFeedback('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      const data = isRegister
        ? await registerUser({ fullName, email, password })
        : await loginUser({ email, password })

      login(data.token, data.user)
      navigate(redirectPath, { replace: true })
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto max-w-md">
        {!isRegister && redirectedFromProtected && (
          <p className="mb-4 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-800">
            Please log in to access <span className="font-medium">{redirectPath}</span>.
          </p>
        )}

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isRegister ? 'Create an account' : 'Log in'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {isRegister
                ? 'Enter your details to create your PulseWorks-AI account.'
                : 'Sign in with your account credentials to access your task workspace.'}
            </p>
          </CardHeader>

          <form className="space-y-4 px-6 pb-6" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  placeholder="Your name"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                  aria-hidden="true"
                />
                <Input
                  className="pl-9"
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {!isRegister && (
                  <Link className="text-xs text-violet-700 hover:underline" to="/forgot-password">
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <LockKeyhole
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                  aria-hidden="true"
                />
                <Input
                  className="pl-9"
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder="Password"
                  minLength={8}
                  required
                />
              </div>
            </div>

            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Confirm password"
                  minLength={8}
                  required
                />
              </div>
            )}

            {feedback && (
              <p aria-live="polite" className="rounded-lg bg-violet-50 p-3 text-sm text-violet-800">
                {feedback}
              </p>
            )}

            <Button className="w-full" type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting
                ? isRegister
                  ? 'Creating account...'
                  : 'Logging in...'
                : isRegister
                  ? 'Create account'
                  : 'Log in'}
            </Button>

            {!isRegister && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleDemoAccess}
              >
                Explore Demo Workspace
              </Button>
            )}
          </form>

          <p className="border-t border-slate-100 px-6 py-4 text-center text-sm text-slate-600">
            {isRegister ? 'Already registered?' : 'New to PulseWorks-AI?'}{' '}
            <Link
              className="font-medium text-violet-700 hover:underline"
              to={isRegister ? '/login' : '/register'}
            >
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
