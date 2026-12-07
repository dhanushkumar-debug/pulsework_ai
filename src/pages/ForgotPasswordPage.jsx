import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { Button, Card, CardHeader, Input, Label } from '../components/ui'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-10 text-slate-900 sm:py-14">
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
            <p className="mt-2 text-sm text-slate-600">
              Enter your account email and we will prepare a reset link once email delivery is
              configured.
            </p>
          </CardHeader>

          <form className="space-y-4 px-6 pb-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                  aria-hidden="true"
                />
                <Input
                  id="reset-email"
                  type="email"
                  className="pl-9"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setSubmitted(false)
                  }}
                  required
                />
              </div>
            </div>

            {submitted && (
              <p
                aria-live="polite"
                className="rounded-lg bg-violet-50 p-3 text-sm text-violet-800"
              >
                Password reset email delivery is not enabled yet for{' '}
                <span className="font-medium">{email}</span>. Please contact your workspace
                administrator or return to login.
              </p>
            )}

            <Button type="submit" className="w-full" size="lg">
              Request reset link
            </Button>
          </form>

          <div className="border-t border-slate-100 px-6 py-4 text-center text-sm text-slate-600">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium text-violet-700 hover:underline"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to Log in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
