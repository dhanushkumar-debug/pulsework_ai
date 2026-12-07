import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Layers, Sparkles, TrendingUp } from 'lucide-react'
import heroImage from '../assets/hero.png'
import { Button } from '../components/ui'
import { useAuth } from '../context/useAuth'

const features = [
  {
    title: 'Simple workflows',
    description: 'Bring everyday tasks together and keep your team moving without unnecessary clutter.',
    icon: Layers,
  },
  {
    title: 'Helpful AI',
    description: 'Let AI take care of routine coordination so people can focus on high-impact decisions.',
    icon: Sparkles,
  },
  {
    title: 'Clear progress',
    description: 'See what is happening across priorities, owners, and due dates at a single glance.',
    icon: TrendingUp,
  },
]

export function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="bg-white text-slate-900">
      <section
        id="home"
        className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-24 md:grid-cols-2"
      >
        <div>
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
            <Sparkles size={13} aria-hidden="true" />
            A better way to work
          </p>
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Make room for meaningful work.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
            PulseWorks-AI brings your team, tools, and tasks together in one simple workspace so
            every project stays on track.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {isAuthenticated ? (
              <>
                <Button asChild size="lg">
                  <Link to="/dashboard">
                    Go to Dashboard <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/create-task">Create a task</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link to="/login">
                    Log in to create tasks <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/register">Create free account</Link>
                </Button>
              </>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-violet-600" aria-hidden="true" />
              Instant client-side navigation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-violet-600" aria-hidden="true" />
              Real-time MongoDB task sync
            </span>
          </div>
        </div>

        <div className="flex min-h-72 items-center justify-center rounded-2xl bg-slate-950 p-8 shadow-lg">
          <img className="w-52 max-w-full" src={heroImage} alt="PulseWorks AI workspace preview" />
        </div>
      </section>

      <section id="features" className="border-t border-slate-200 bg-slate-50 px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Everything your team needs
              </h2>
              <p className="mt-3 max-w-xl text-slate-600">
                Practical tools to organize tasks, assign owners, and track progress effortlessly.
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/features">
                View all features <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {features.map(({ title, description, icon: Icon }) => (
              <article
                key={title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-violet-200 hover:shadow-sm"
              >
                <span className="mb-4 grid size-10 place-items-center rounded-lg bg-violet-50 text-violet-700">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
