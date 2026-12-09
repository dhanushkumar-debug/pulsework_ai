import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Input } from '../components/ui'
import { TaskComments } from '../components/TaskComments'
import { TeamActivity } from '../components/TeamActivity'
import { useAuth } from '../context/useAuth'
import { useRealtimeTasks } from '../hooks/useRealtimeTasks'
import {
  deleteTask,
  fetchMockTasks,
  fetchTaskAssignees,
  fetchTasks,
  updateTask,
} from '../lib/api'
import { priorityBadgeClasses, statusBadgeClasses } from '../lib/taskStyles'

const STATUS_FILTERS = ['All', 'Pending', 'In Progress', 'Completed']

export function DashboardPage() {
  const { token, user, logout, socket, realtimeStatus } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [mockTasks, setMockTasks] = useState([])
  const [isLoadingMockTasks, setIsLoadingMockTasks] = useState(true)
  const [mockApiError, setMockApiError] = useState('')
  const [mockApiAttempt, setMockApiAttempt] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const isAdmin = user?.role === 'admin'

  useRealtimeTasks(socket, setTasks)

  useEffect(() => {
    let active = true

    async function loadTasks() {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const data = await fetchTasks(token)
        if (active) {
          setTasks(data.tasks)
        }
      } catch (error) {
        if (!active) return
        if (error.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }
        setErrorMessage(error.message)
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadTasks()
    return () => {
      active = false
    }
  }, [token, logout, navigate])

  useEffect(() => {
    if (!isAdmin) return

    let active = true
    fetchTaskAssignees(token)
      .then((data) => {
        if (active) setEmployees(data.employees)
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

    return () => {
      active = false
    }
  }, [isAdmin, token, logout, navigate])

  useEffect(() => {
    const controller = new AbortController()

    async function loadMockTasks() {
      setIsLoadingMockTasks(true)
      setMockApiError('')
      try {
        const data = await fetchMockTasks(controller.signal)
        setMockTasks(data)
      } catch (error) {
        if (!controller.signal.aborted) {
          setMockApiError(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMockTasks(false)
        }
      }
    }

    loadMockTasks()
    return () => controller.abort()
  }, [mockApiAttempt])

  async function handleStatusChange(taskId, nextStatus) {
    setErrorMessage('')
    try {
      const data = await updateTask(token, taskId, { status: nextStatus })
      setTasks((prev) => prev.map((task) => (task.id === taskId ? data.task : task)))
    } catch (error) {
      if (error.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      setErrorMessage(error.message)
    }
  }

  async function handleDeleteTask(taskId) {
    setErrorMessage('')
    try {
      await deleteTask(token, taskId)
      setTasks((prev) => prev.filter((task) => task.id !== taskId))
    } catch (error) {
      if (error.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      setErrorMessage(error.message)
    }
  }

  async function handleTaskUpdate(taskId, updates) {
    setErrorMessage('')
    try {
      const data = await updateTask(token, taskId, updates)
      setTasks((prev) => prev.map((task) => (task.id === taskId ? data.task : task)))
    } catch (error) {
      if (error.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      setErrorMessage(error.message)
    }
  }

  async function handleTaskDetailsSubmit(event, taskId) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    await handleTaskUpdate(taskId, {
      title: String(formData.get('title') || ''),
      description: String(formData.get('description') || ''),
      dueDate: String(formData.get('dueDate') || ''),
    })
  }

  const stats = useMemo(() => {
    const total = tasks.length
    const pending = tasks.filter((t) => t.status === 'Pending').length
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    return [
      { label: 'Total Tasks', value: total, icon: Layers, accent: 'bg-slate-100 text-slate-700' },
      { label: 'Pending', value: pending, icon: Clock, accent: 'bg-amber-100 text-amber-800' },
      {
        label: 'In Progress',
        value: inProgress,
        icon: ClipboardList,
        accent: 'bg-violet-100 text-violet-700',
      },
      {
        label: 'Completed',
        value: completed,
        icon: CheckCircle2,
        accent: 'bg-emerald-100 text-emerald-700',
      },
    ]
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === 'All' || task.status === statusFilter
      if (!matchesStatus) return false
      if (!query) return true
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.assignedEmployee.toLowerCase().includes(query) ||
        task.assignedEmail?.toLowerCase().includes(query)
      )
    })
  }, [tasks, searchQuery, statusFilter])

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-8 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-violet-700">Workspace Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {user?.fullName || user?.email}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isAdmin
                ? 'Manage tasks across the team, assign employees, and update progress.'
                : 'View team tasks, track your assignments, and create tasks for yourself.'}
            </p>
            <p className="mt-1 text-xs text-slate-500" aria-live="polite">
              {user?.isDemo
                ? 'Live updates are unavailable in demo mode.'
                : `Live updates ${realtimeStatus}.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/profile">View Profile</Link>
            </Button>
            <Button asChild>
              <Link to="/create-task">
                <PlusCircle size={16} aria-hidden="true" />
                Create Task
              </Link>
            </Button>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Task summary">
          {stats.map(({ label, value, icon: Icon, accent }) => (
            <Card key={label}>
              <CardContent className="flex items-center justify-between pt-6">
                <div>
                  <p className="text-sm font-medium text-slate-600">{label}</p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
                    {value}
                  </p>
                </div>
                <span className={`grid size-11 place-items-center rounded-xl ${accent}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card>
          <CardHeader className="border-b border-slate-100">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Workspace Tasks ({filteredTasks.length})
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Manage active tasks across your PulseWorks-AI team.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative sm:w-64">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <Input
                    type="search"
                    className="h-9 pl-9"
                    placeholder="Search tasks or assignees..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    aria-label="Search tasks"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
                  {STATUS_FILTERS.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        statusFilter === status
                          ? 'bg-violet-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardHeader>

          <div className="divide-y divide-slate-100 p-6 pt-2">
            {errorMessage && (
              <p className="my-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p>
            )}

            {isLoading ? (
              <p className="py-6 text-sm text-slate-500">Loading workspace tasks...</p>
            ) : filteredTasks.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-600">
                  {tasks.length === 0
                    ? 'No tasks created yet. Create your first task to get started.'
                    : 'No tasks match your current search or status filter.'}
                </p>
                {tasks.length === 0 && (
                  <Button asChild className="mt-4" size="sm">
                    <Link to="/create-task">Create your first task</Link>
                  </Button>
                )}
              </div>
            ) : (
              filteredTasks.map((task) => (
                <article
                  key={task.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-slate-900">{task.title}</h3>
                      <Badge
                        className={
                          priorityBadgeClasses[task.priority] || 'bg-slate-100 text-slate-700'
                        }
                      >
                        {task.priority}
                      </Badge>
                      <Badge
                        className={statusBadgeClasses[task.status] || 'bg-slate-100 text-slate-700'}
                      >
                        {task.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{task.description}</p>
                    <p className="text-xs text-slate-500">
                      Assigned to {task.assignedEmployee} · Due {task.dueDate}
                    </p>
                    {isAdmin && (
                      <details className="pt-2">
                        <summary className="cursor-pointer text-xs font-medium text-violet-700">
                          Edit task details
                        </summary>
                        <form
                          className="mt-3 grid gap-3 rounded-lg border border-slate-200 bg-white p-3"
                          onSubmit={(event) => handleTaskDetailsSubmit(event, task.id)}
                        >
                          <Input
                            name="title"
                            aria-label={`Title for ${task.title}`}
                            defaultValue={task.title}
                            maxLength={200}
                            required
                          />
                          <textarea
                            name="description"
                            aria-label={`Description for ${task.title}`}
                            className="min-h-20 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500"
                            defaultValue={task.description}
                            maxLength={2000}
                            required
                          />
                          <Input
                            name="dueDate"
                            type="date"
                            aria-label={`Due date for ${task.title}`}
                            defaultValue={task.dueDate}
                            required
                          />
                          <Button type="submit" size="sm" className="justify-self-start">
                            Save details
                          </Button>
                        </form>
                      </details>
                    )}
                    <TaskComments taskId={task.id} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start">
                    {(isAdmin || task.assignedTo === user?.id) && (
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
                    )}
                    {isAdmin && (
                      <>
                        <select
                          aria-label={`Priority for ${task.title}`}
                          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-violet-500"
                          value={task.priority}
                          onChange={(event) =>
                            handleTaskUpdate(task.id, { priority: event.target.value })
                          }
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                        {employees.length > 0 && (
                          <select
                            aria-label={`Assignee for ${task.title}`}
                            className="h-9 max-w-48 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-violet-500"
                            value={task.assignedTo}
                            onChange={(event) =>
                              handleTaskUpdate(task.id, { assignedTo: event.target.value })
                            }
                          >
                            {!task.assignedTo && (
                              <option value="" disabled>
                                Choose employee
                              </option>
                            )}
                            {employees.map((employee) => (
                              <option key={employee.id} value={employee.id}>
                                {employee.fullName}
                              </option>
                            ))}
                          </select>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Delete ${task.title}`}
                          onClick={() => handleDeleteTask(task.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </Button>
                      </>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </Card>

        <TeamActivity />

        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Mock API Task Suggestions</h2>
              <p className="mt-1 text-sm text-slate-600">
                Sample tasks loaded from DummyJSON. These are separate from your workspace tasks.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMockApiAttempt((attempt) => attempt + 1)}
              disabled={isLoadingMockTasks}
            >
              <RefreshCw size={14} aria-hidden="true" />
              {isLoadingMockTasks ? 'Loading...' : 'Refresh suggestions'}
            </Button>
          </CardHeader>

          <div className="divide-y divide-slate-100 px-6">
            {isLoadingMockTasks ? (
              <p className="py-5 text-sm text-slate-500" role="status">
                Loading mock API tasks...
              </p>
            ) : mockApiError ? (
              <p className="py-5 text-sm text-red-700" role="alert">
                Could not load mock API tasks: {mockApiError}
              </p>
            ) : mockTasks.length === 0 ? (
              <p className="py-5 text-sm text-slate-500">The mock API returned no tasks.</p>
            ) : (
              mockTasks.map((task) => (
                <article
                  key={task.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <h3 className="text-sm font-medium text-slate-900">{task.todo}</h3>
                  <Badge
                    className={
                      task.completed
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }
                  >
                    {task.completed ? 'Completed' : 'Suggested'}
                  </Badge>
                </article>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
