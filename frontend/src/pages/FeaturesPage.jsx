import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardList, Layers, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react'
import { Button, Card, CardContent, CardHeader } from '../components/ui'
import { useAuth } from '../context/useAuth'

const capabilities = [
  {
    title: 'Simple Workflows',
    description:
      'Create, assign, and prioritize tasks with structured forms and instant validation so nothing slips through.',
    icon: Layers,
  },
  {
    title: 'Helpful AI Assistance',
    description:
      'Automate routine status tracking and keep teams aligned around outcomes instead of manual check-ins.',
    icon: Sparkles,
  },
  {
    title: 'Clear Progress Dashboard',
    description:
      'Filter by status, inspect upcoming deadlines, and update task completion from a single workspace view.',
    icon: TrendingUp,
  },
  {
    title: 'Role-Ready Task Assignment',
    description:
      'Assign owners, set priority levels, and manage due dates across cross-functional contributors.',
    icon: ClipboardList,
  },
  {
    title: 'Protected Workspace Sessions',
    description:
      'JWT-backed authentication secures your tasks and restores your workspace session seamlessly.',
    icon: ShieldCheck,
  },
  {
    title: 'Fast Single-Page Navigation',
    description:
      'Move cleanly between the landing overview, dashboard, task builder, and profile without full page reloads.',
    icon: CheckCircle2,
  },
]

export function FeaturesPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="bg-slate-50 px-5 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-violet-700">Platform Capabilities</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Built for focused teams and fast execution
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Explore how PulseWorks-AI organizes daily task creation, ownership tracking, and
            workspace visibility in one cohesive interface.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="flex flex-col justify-between transition hover:border-violet-200">
              <CardHeader className="pb-3">
                <span className="mb-4 grid size-10 place-items-center rounded-lg bg-violet-100 text-violet-700">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-600">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-violet-200 bg-white">
          <div className="flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                {isAuthenticated
                  ? 'Ready to manage your team tasks?'
                  : 'Ready to start organizing your workspace?'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {isAuthenticated
                  ? 'Jump straight into your Dashboard or create a new task right away.'
                  : 'Create an account or sign in to access the PulseWorks-AI dashboard and task builder.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {isAuthenticated ? (
                <>
                  <Button asChild>
                    <Link to="/dashboard">
                      Open Dashboard <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/create-task">Create Task</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild>
                    <Link to="/register">
                      Get started <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/login">Log in</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
