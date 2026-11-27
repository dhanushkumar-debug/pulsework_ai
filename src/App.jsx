import { useEffect, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Command,
  Layers3,
  LockKeyhole,
  Mail,
  Sparkles,
  Workflow,
} from 'lucide-react'
import heroImage from './assets/hero.png'
import { Button, Card, CardHeader, Input, Label } from './components/ui'

const features = [
  {
    icon: Workflow,
    number: '01',
    title: 'Workflows that work for you',
    description:
      'Connect your tools and turn repetitive processes into smooth, reliable workflows your whole team can trust.',
  },
  {
    icon: Sparkles,
    number: '02',
    title: 'AI with a purpose',
    description:
      'Put practical AI to work on the busywork, so your people can spend their time on the work that matters.',
  },
  {
    icon: BarChart3,
    number: '03',
    title: 'Clarity at every step',
    description:
      'See what is moving, what needs attention, and where your team is making a difference — all in one place.',
  },
]

function Logo() {
  return (
    <a
      href="#home"
      className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-white"
      aria-label="PulseWorks AI home"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-950/40">
        <Layers3 size={19} strokeWidth={2.2} />
      </span>
      <span className="text-[17px]">PulseWorks<span className="text-violet-400">.AI</span></span>
    </a>
  )
}

function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#08090d] text-white">
      <header className="relative z-10 border-b border-white/[0.07]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-12" aria-label="Main navigation">
          <Logo />
          <div className="hidden items-center gap-9 text-sm text-slate-400 md:flex">
            <a className="transition hover:text-white" href="#features">Platform</a>
            <a className="transition hover:text-white" href="#how-it-works">How it works</a>
            <a className="transition hover:text-white" href="#about">About</a>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <a href="#login" className="px-2 py-2 text-sm font-medium text-slate-300 transition hover:text-white sm:px-3">Log in</a>
            <Button asChild size="sm">
              <a href="#register">Get started <ArrowUpRight size={15} /></a>
            </Button>
          </div>
        </nav>
      </header>

      <main>
        <section id="home" className="relative isolate">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_38%,rgba(107,55,213,0.2),transparent_38%),linear-gradient(180deg,#0b0b12_0%,#08090d_84%)]" />
          <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />

          <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-8 px-5 pb-16 pt-16 sm:px-8 md:pb-20 md:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:py-20">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3.5 py-1.5 text-xs font-medium text-violet-200">
                <span className="size-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_2px_rgba(167,139,250,.5)]" />
                A calmer way to move work forward
              </div>
              <h1 className="max-w-[740px] text-[clamp(3.2rem,7.3vw,6.25rem)] font-semibold leading-[0.99] tracking-[-0.065em] text-white">
                Make room for
                <span className="block bg-gradient-to-r from-violet-300 via-purple-300 to-fuchsia-300 bg-clip-text pb-2 text-transparent">meaningful work.</span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">
                PulseWorks brings your people, processes, and AI together — so your team can spend less time managing work and more time making an impact.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <a href="#register">Start building for free <ArrowRight size={17} /></a>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="#features">Explore the platform <ArrowDownRight size={17} /></a>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-2"><Check size={14} className="text-violet-300" /> No credit card required</span>
                <span className="inline-flex items-center gap-2"><Check size={14} className="text-violet-300" /> Set up in minutes</span>
              </div>
            </div>

            <div className="relative mx-auto flex h-[380px] w-full max-w-[540px] items-center justify-center sm:h-[480px]">
              <div className="absolute left-1/2 top-1/2 size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[85px] sm:size-[390px]" />
              <div className="absolute left-1/2 top-1/2 size-[295px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] sm:size-[410px]" />
              <div className="absolute left-1/2 top-1/2 size-[225px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-violet-200/15 sm:size-[325px]" />
              <div className="absolute left-[13%] top-[20%] size-2 rounded-full bg-fuchsia-300 shadow-[0_0_20px_5px_rgba(216,180,254,.35)]" />
              <div className="absolute right-[12%] top-[30%] size-1.5 rounded-full bg-violet-200 shadow-[0_0_15px_4px_rgba(196,181,253,.5)]" />
              <img src={heroImage} alt="Layered PulseWorks platform icon" className="relative z-10 w-[235px] drop-shadow-[0_18px_42px_rgba(113,54,255,.24)] sm:w-[295px]" />

              <div className="absolute left-0 top-[15%] z-20 hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#15141d]/90 px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur-md sm:flex">
                <span className="grid size-9 place-items-center rounded-xl bg-violet-400/15 text-violet-300"><Workflow size={17} /></span>
                <span><span className="block text-xs font-medium text-white">Workflow complete</span><span className="mt-0.5 block text-[11px] text-slate-500">All systems running smoothly</span></span>
                <span className="ml-1 size-1.5 rounded-full bg-emerald-400" />
              </div>
              <div className="absolute bottom-[13%] right-0 z-20 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#15141d]/90 px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur-md">
                <span className="grid size-9 place-items-center rounded-xl bg-fuchsia-400/15 text-fuchsia-300"><Sparkles size={17} /></span>
                <span><span className="block text-xs font-medium text-white">More time for what matters</span><span className="mt-0.5 block text-[11px] text-slate-500">Your team, in its flow</span></span>
              </div>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-600">Built for teams ready to do their best work</p>
              <div className="flex items-center gap-6 text-xs font-medium text-slate-500 sm:gap-9">
                <span>Thoughtful automation</span><span>Human-first AI</span><span className="hidden sm:inline">One connected workspace</span>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-white/[0.06] bg-[#0b0c11] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">The PulseWorks approach</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.045em] text-white sm:text-5xl">Work should feel like it&apos;s working.</h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-400">A more connected, thoughtful way to bring your best ideas to life — without adding more to your plate.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {features.map(({ icon: Icon, number, title, description }) => (
                <article key={number} className="group rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.035] to-transparent p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/25 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-xl border border-violet-300/15 bg-violet-400/[0.08] text-violet-300 transition group-hover:bg-violet-400/15"><Icon size={20} /></span>
                    <span className="font-mono text-xs text-slate-600">{number}</span>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold tracking-tight text-white">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
                  <a href="#register" className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition hover:text-violet-200">Explore more <ChevronRight size={15} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl border border-violet-300/15 bg-[radial-gradient(ellipse_at_80%_0%,rgba(124,58,237,.18),transparent_45%),#101016] p-7 sm:p-10 md:flex-row md:items-center lg:p-14">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Your next chapter starts here</span>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.045em] text-white sm:text-4xl">Ready to put your team in its flow?</h2>
              <p className="mt-4 text-sm leading-6 text-slate-400 sm:text-base">Bring a little more clarity and a lot more possibility to the way you work.</p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <a href="#register">Get started <ArrowUpRight size={17} /></a>
            </Button>
          </div>
        </section>
      </main>

      <footer id="about" className="border-t border-white/[0.07] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <Logo />
          <p className="text-xs text-slate-600">© {new Date().getFullYear()} PulseWorks AI. Make room for meaningful work.</p>
        </div>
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
      setFeedback('Your passwords do not match. Please try again.')
      return
    }

    setFeedback(
      isRegister
        ? 'Your account details are ready. Connect an authentication provider to finish creating your account.'
        : 'Your sign-in form is ready. Connect an authentication provider to continue.',
    )
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08090d] px-4 py-8 text-white sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_15%,rgba(110,55,220,.15),transparent_36%),radial-gradient(ellipse_at_88%_85%,rgba(82,40,164,.12),transparent_35%)]" />
      <div className="relative z-10 w-full max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <a href="#home" className="text-sm text-slate-400 transition hover:text-white">Back to home</a>
        </div>

        <Card className="grid overflow-hidden border-white/10 bg-[#101116] shadow-[0_30px_100px_rgba(0,0,0,.4)] lg:grid-cols-[.9fr_1.1fr]">
          <div className="relative hidden min-h-[590px] flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-[radial-gradient(ellipse_at_50%_80%,rgba(124,58,237,.25),transparent_46%),linear-gradient(145deg,#171523,#101116_70%)] p-9 lg:flex xl:p-12">
            <div className="absolute -right-24 top-28 size-72 rounded-full border border-violet-300/[0.08]" />
            <div className="absolute -right-12 top-40 size-48 rounded-full border border-violet-300/[0.1]" />
            <div className="relative">
              <span className="grid size-12 place-items-center rounded-2xl border border-violet-300/20 bg-violet-300/10 text-violet-200"><Command size={22} /></span>
              <p className="mt-8 max-w-sm text-3xl font-semibold leading-tight tracking-[-0.04em]">
                Give good work the space it deserves.
              </p>
              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
                One thoughtful workspace to bring your people, processes, and ideas together.
              </p>
            </div>
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-violet-400/15 text-violet-300"><Sparkles size={17} /></span>
                <div><p className="text-sm font-medium text-white">More flow. Less friction.</p><p className="mt-1 text-xs text-slate-500">A better rhythm for your team.</p></div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center px-5 py-9 sm:px-10 sm:py-12 lg:px-12">
            <div className="w-full max-w-md">
              <CardHeader className="mb-7 p-0">
                <div className="mb-5 grid size-11 place-items-center rounded-xl border border-violet-300/15 bg-violet-400/[0.09] text-violet-300 lg:hidden">
                  {isRegister ? <Sparkles size={19} /> : <LockKeyhole size={19} />}
                </div>
                <h1 className="text-3xl font-semibold tracking-[-0.045em] text-white">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {isRegister ? 'Start making room for the work that matters.' : 'Sign in to pick up where your team left off.'}
                </p>
              </CardHeader>

              <form className="space-y-5" onSubmit={handleSubmit}>
                {isRegister && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <Input autoComplete="name" id="fullName" name="fullName" placeholder="Alex Morgan" required />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <Input autoComplete="email" className="pl-10" id="email" name="email" placeholder="you@company.com" required type="email" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="password">Password</Label>
                    {!isRegister && (
                      <a
                        href="#forgot-password"
                        onClick={(event) => {
                          event.preventDefault()
                          setFeedback('Password reset is not connected yet. Please contact your workspace administrator.')
                        }}
                        className="text-xs font-medium text-violet-300 transition hover:text-violet-200"
                      >
                        Forgot password?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    <Input autoComplete={isRegister ? 'new-password' : 'current-password'} className="pl-10" id="password" name="password" placeholder="At least 8 characters" required type="password" minLength={8} />
                  </div>
                </div>
                {isRegister && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <div className="relative">
                      <LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                      <Input autoComplete="new-password" className="pl-10" id="confirmPassword" name="confirmPassword" placeholder="Re-enter your password" required type="password" minLength={8} />
                    </div>
                  </div>
                )}
                {feedback && <p aria-live="polite" className="rounded-lg border border-violet-300/15 bg-violet-300/[0.07] px-3.5 py-3 text-sm leading-5 text-violet-100">{feedback}</p>}
                <Button type="submit" className="w-full" size="lg">
                  {isRegister ? 'Create account' : 'Log in'} <ArrowRight size={17} />
                </Button>
              </form>

              <p className="mt-7 text-center text-sm text-slate-400">
                {isRegister ? 'Already have an account?' : 'New to PulseWorks?'}{' '}
                <a className="font-medium text-violet-300 transition hover:text-violet-200" href={isRegister ? '#login' : '#register'}>
                  {isRegister ? 'Log in' : 'Create an account'}
                </a>
              </p>
              <p className="mt-8 text-center text-xs leading-5 text-slate-600">
                By continuing, you agree to PulseWorks AI&apos;s terms of service and privacy policy.
              </p>
            </div>
          </div>
        </Card>
        <p className="mt-6 text-center text-xs text-slate-600">Thoughtfully built for people doing meaningful work.</p>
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

  if (page === 'login' || page === 'register') {
    return <AuthPage key={page} mode={page} />
  }

  return <LandingPage />
}

export default App
