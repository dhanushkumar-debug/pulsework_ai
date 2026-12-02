import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { ArrowRight, ClipboardList, LockKeyhole, LogOut, Mail, Trash2 } from 'lucide-react'
import heroImage from './assets/hero.png'
import { Button, Card, CardHeader, Input, Label } from './components/ui'
import {
  createTask,
  deleteTask,
  fetchTasks,
  getCurrentUser,
  loginUser,
  registerUser,
  updateTask,
} from './lib/api'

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

const AUTH_TOKEN_KEY = 'pulseworks-auth-token'

const priorityBadgeClasses = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-rose-100 text-rose-800',
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <nav className="mx-auto flex max-w-6xl items-center justify-end px-5 py-4" aria-label="Main navigation">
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
              <Button asChild size="lg"><a href="#login">Log in to create tasks <ArrowRight size={16} /></a></Button>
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

function CreateTaskPage({ token, user, onLogout, onUnauthorized }) {
  const [tasks, setTasks] = useState([])
  const [isLoadingTasks, setIsLoadingTasks] = useState(true)
  const [taskError, setTaskError] = useState('')
  const [submitMessage, setSubmitMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      status: 'Pending',
    },
  })

  useEffect(() => {
    let active = true

    async function loadTasks() {
      setIsLoadingTasks(true)
      setTaskError('')
      try {
        const data = await fetchTasks(token)
        if (active) {
          setTasks(data.tasks)
        }
      } catch (error) {
        if (!active) return
        if (error.status === 401) {
          onUnauthorized()
          return
        }
        setTaskError(error.message)
      } finally {
        if (active) {
          setIsLoadingTasks(false)
        }
      }
    }

    loadTasks()
    return () => {
      active = false
    }
  }, [token, onUnauthorized])

  async function onSubmit(taskData) {
    setIsSubmitting(true)
    setTaskError('')
    setSubmitMessage('')
    try {
      const data = await createTask(token, taskData)
      setTasks((prev) => [data.task, ...prev])
      setSubmitMessage('Task saved to MongoDB.')
      reset({
        title: '',
        description: '',
        assignedEmployee: '',
        priority: '',
        dueDate: '',
        status: 'Pending',
      })
    } catch (error) {
      if (error.status === 401) {
        onUnauthorized()
        return
      }
      setTaskError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setTaskError('')
    try {
      const data = await updateTask(token, taskId, { status: nextStatus })
      setTasks((prev) => prev.map((task) => (task.id === taskId ? data.task : task)))
    } catch (error) {
      if (error.status === 401) {
        onUnauthorized()
        return
      }
      setTaskError(error.message)
    }
  }

  async function handleDeleteTask(taskId) {
    setTaskError('')
    try {
      await deleteTask(token, taskId)
      setTasks((prev) => prev.filter((task) => task.id !== taskId))
    } catch (error) {
      if (error.status === 401) {
        onUnauthorized()
        return
      }
      setTaskError(error.message)
    }
  }

  const controlClassName =
    'flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15'

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            Signed in as <span className="font-medium text-slate-900">{user?.fullName || user?.email}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onLogout}>
            <LogOut size={15} />
            Log out
          </Button>
        </div>

        <Card>
          <CardHeader className="border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-violet-100 text-violet-700">
                <ClipboardList size={20} aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Create New Task</h1>
                <p className="mt-1 text-sm text-slate-600">Add the details and assign an owner for this task.</p>
              </div>
            </div>
          </CardHeader>

          <form className="space-y-5 p-6" noValidate onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="title">Task title</Label>
              <Input
                id="title"
                placeholder="e.g. Prepare product launch"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'title-error' : undefined}
                {...register('title', { required: 'Please enter a task title.' })}
              />
              {errors.title && <p id="title-error" className="text-sm text-red-600">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className="min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                placeholder="Add a brief description of the task"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'description-error' : undefined}
                {...register('description', { required: 'Please add a task description.' })}
              />
              {errors.description && <p id="description-error" className="text-sm text-red-600">{errors.description.message}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="assignedEmployee">Assigned employee</Label>
                <select
                  id="assignedEmployee"
                  className={controlClassName}
                  aria-invalid={Boolean(errors.assignedEmployee)}
                  aria-describedby={errors.assignedEmployee ? 'employee-error' : undefined}
                  {...register('assignedEmployee', { required: 'Please select an employee.' })}
                >
                  <option value="">Select an employee</option>
                  <option value="Alex Morgan">Alex Morgan</option>
                  <option value="Jamie Chen">Jamie Chen</option>
                  <option value="Taylor Brooks">Taylor Brooks</option>
                  <option value="Jordan Lee">Jordan Lee</option>
                </select>
                {errors.assignedEmployee && <p id="employee-error" className="text-sm text-red-600">{errors.assignedEmployee.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  className={controlClassName}
                  aria-invalid={Boolean(errors.priority)}
                  aria-describedby={errors.priority ? 'priority-error' : undefined}
                  {...register('priority', { required: 'Please select a priority.' })}
                >
                  <option value="">Select priority</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
                {errors.priority && <p id="priority-error" className="text-sm text-red-600">{errors.priority.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  aria-invalid={Boolean(errors.dueDate)}
                  aria-describedby={errors.dueDate ? 'due-date-error' : undefined}
                  {...register('dueDate', { required: 'Please select a due date.' })}
                />
                {errors.dueDate && <p id="due-date-error" className="text-sm text-red-600">{errors.dueDate.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Task status</Label>
                <select
                  id="status"
                  className={controlClassName}
                  aria-invalid={Boolean(errors.status)}
                  aria-describedby={errors.status ? 'status-error' : undefined}
                  {...register('status', { required: 'Please select a task status.' })}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
                {errors.status && <p id="status-error" className="text-sm text-red-600">{errors.status.message}</p>}
              </div>
            </div>

            {taskError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{taskError}</p>}
            {submitMessage && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{submitMessage}</p>}

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? 'Saving task...' : 'Create Task'}
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader className="border-b border-slate-100">
            <h2 className="text-lg font-semibold tracking-tight">Saved Tasks ({tasks.length})</h2>
            <p className="mt-1 text-sm text-slate-600">Tasks stored in your MongoDB workspace.</p>
          </CardHeader>

          <div className="divide-y divide-slate-100 p-6 pt-2">
            {isLoadingTasks ? (
              <p className="py-4 text-sm text-slate-500">Loading tasks...</p>
            ) : tasks.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">No tasks created yet. Add your first task above.</p>
            ) : (
              tasks.map((task) => (
                <article key={task.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-slate-900">{task.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityBadgeClasses[task.priority] || 'bg-slate-100 text-slate-700'}`}>
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{task.description}</p>
                    <p className="text-xs text-slate-500">
                      Assigned to {task.assignedEmployee} · Due {task.dueDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start">
                    <select
                      aria-label={`Status for ${task.title}`}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-violet-500"
                      value={task.status}
                      onChange={(event) => handleStatusChange(task.id, event.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </article>
              ))
            )}
          </div>
        </Card>
      </div>
    </main>
  )
}

function AuthPage({ mode, onAuthSuccess }) {
  const isRegister = mode === 'register'
  const [feedback, setFeedback] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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

      onAuthSuccess(data.token, data.user)
    } catch (error) {
      setFeedback(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-md">
        <div className="mb-8 flex items-center justify-end">
          <a className="text-sm text-slate-600 hover:text-violet-700" href="#home">Home</a>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isRegister ? 'Create an account' : 'Log in'}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {isRegister
                ? 'Enter your details to create your PulseWorks account.'
                : 'Sign in with your account credentials to access your task workspace.'}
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
            <Button className="w-full" type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (isRegister ? 'Creating account...' : 'Logging in...') : (isRegister ? 'Create account' : 'Log in')}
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
  return route === 'login' || route === 'register' || route === 'create-task' ? route : 'home'
}

function App() {
  const [page, setPage] = useState(getPage)
  const [token, setToken] = useState(() => window.localStorage.getItem(AUTH_TOKEN_KEY) || '')
  const [user, setUser] = useState(null)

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

  useEffect(() => {
    if (!token || user) {
      return
    }

    let active = true

    getCurrentUser(token)
      .then((data) => {
        if (active) {
          setUser(data.user)
        }
      })
      .catch(() => {
        if (active) {
          window.localStorage.removeItem(AUTH_TOKEN_KEY)
          setToken('')
          setUser(null)
        }
      })

    return () => {
      active = false
    }
  }, [token, user])

  function handleAuthSuccess(nextToken, nextUser) {
    window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
    window.location.hash = 'create-task'
  }

  function handleLogout() {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken('')
    setUser(null)
    window.location.hash = 'login'
  }

  if (token && !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600">
        Restoring your session...
      </main>
    )
  }

  if (token && user) {
    return (
      <CreateTaskPage
        token={token}
        user={user}
        onLogout={handleLogout}
        onUnauthorized={handleLogout}
      />
    )
  }

  if (page === 'home') return <LandingPage />
  if (page === 'create-task') return <AuthPage key="login" mode="login" onAuthSuccess={handleAuthSuccess} />
  return <AuthPage key={page} mode={page} onAuthSuccess={handleAuthSuccess} />
}

export default App
