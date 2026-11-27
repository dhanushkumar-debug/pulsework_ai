import { useEffect, useState } from 'react'
import { ArrowRight, Layers3, LockKeyhole, Mail } from 'lucide-react'
import heroImage from './assets/hero.png'
import { Button, Card, CardHeader, Input, Label } from './components/ui'

const features = [
  {
    title: 'Simple workflows',
    description: 'Bring everyday tasks together and keep your team moving.',
  },
  {
    title: 'Helpful AI',
    description: 'Let AI take care of routine work so people can focus.',
  },
  {
    title: 'Clear progress',
    description: 'See what is happening and what needs attention.',
  },
]

function Logo() {
  return (
    <a href="#home" className="flex items-center gap-2 font-semibold text-slate-900" aria-label="PulseWorks AI home">
      <span className="grid size-8 place-items-center rounded-lg bg-violet-600 text-white">
        <Layers3 size={18} />
      </span>
      <span>PulseWorks AI</span>
    </a>
  )
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4" aria-label="Main navigation">
          <Logo />
          <div className="flex items-center gap-5 text-sm">
            <a className="hidden text-slate-600 hover:text-violet-700 sm:inline" href="#features">Features</a>
            <a className="text-slate-600 hover:text-violet-700" href="#login">Log in</a>
            <Button asChild size="sm"><a href="#register">Register</a></Button>
          </div>
        </nav>
      </header>

      <main>
        <section id="home" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-24 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-medium text-violet-700">A better way to work</p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Make room for meaningful work.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
              PulseWorks brings your team, tools, and tasks together in one simple workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#register">Get started <ArrowRight size={16} /></a></Button>
              <Button asChild variant="outline" size="lg"><a href="#features">Explore features</a></Button>
            </div>
          </div>
          <div className="flex min-h-64 items-center justify-center rounded-2xl bg-slate-950 p-8">
            <img className="w-48 max-w-full" src={heroImage} alt="" />
          </div>
        </section>

        <section id="features" className="border-t border-slate-200 bg-slate-50 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Everything your team needs</h2>
            <p className="mt-3 max-w-xl text-slate-600">A few practical tools to make the workday easier.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {features.map(({ title, description }) => (
                <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 px-5 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} PulseWorks AI
      </footer>
    </div>
  )
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const [feedback, setFeedback] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    if (isRegister && formData.get('password') !== formData.get('confirmPassword')) {
      setFeedback('Passwords do not match.')
      return
    }

    setFeedback('Connect an authentication provider to enable your account.')
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <a className="text-sm text-slate-600 hover:text-violet-700" href="#home">Home</a>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isRegister ? 'Create an account' : 'Log in'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {isRegister ? 'Enter your details to get started.' : 'Enter your email and password.'}
            </p>
          </CardHeader>

          <form className="space-y-4 px-6 pb-6" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" name="fullName" autoComplete="name" placeholder="Your name" required />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input className="pl-9" id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {!isRegister && (
                  <a
                    className="text-xs text-violet-700 hover:underline"
                    href="#forgot-password"
                    onClick={(event) => {
                      event.preventDefault()
                      setFeedback('Password reset is not connected yet.')
                    }}
                  >
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input className="pl-9" id="password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder="Password" minLength={8} required />
              </div>
            </div>
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Confirm password" minLength={8} required />
              </div>
            )}
            {feedback && <p aria-live="polite" className="rounded-lg bg-violet-50 p-3 text-sm text-violet-800">{feedback}</p>}
            <Button className="w-full" type="submit" size="lg">
              {isRegister ? 'Create account' : 'Log in'}
            </Button>
          </form>

          <p className="border-t border-slate-100 px-6 py-4 text-center text-sm text-slate-600">
            {isRegister ? 'Already registered?' : 'New to PulseWorks?'}{' '}
            <a className="font-medium text-violet-700 hover:underline" href={isRegister ? '#login' : '#register'}>
              {isRegister ? 'Log in' : 'Create an account'}
            </a>
          </p>
        </Card>
      </div>
    </main>
  )
}

function getPage() {
  const route = window.location.hash.slice(1)
  return route === 'login' || route === 'register' ? route : 'home'
}

function App() {
  const [page, setPage] = useState(getPage)

  useEffect(() => {
    function syncPage() {
      const nextPage = getPage()
      if (nextPage !== page) {
        setPage(nextPage)
        window.scrollTo(0, 0)
      }
    }

    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [page])

  return page === 'home' ? <LandingPage /> : <AuthPage key={page} mode={page} />
}

export default App
