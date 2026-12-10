import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Trash2 } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Input, Label } from '../components/ui'
import { TaskComments } from '../components/TaskComments'
import { useAuth } from '../context/useAuth'
import { useRealtimeTasks } from '../hooks/useRealtimeTasks'
import { createTask, deleteTask, fetchTaskAssignees, fetchTasks, updateTask } from '../lib/api'
import { priorityBadgeClasses } from '../lib/taskStyles'

export function CreateTaskPage() {
  const { token, user, logout, socket } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoadingTasks, setIsLoadingTasks] = useState(true)
  const [taskError, setTaskError] = useState('')
  const [employeeError, setEmployeeError] = useState('')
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
  const isAdmin = user?.role === 'admin'

  useRealtimeTasks(socket, setTasks)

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
          logout()
          navigate('/login', { replace: true })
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
        setEmployeeError(error.message)
      })

    return () => {
      active = false
    }
  }, [isAdmin, token, logout, navigate])

  async function onSubmit(taskData) {
    setIsSubmitting(true)
    setTaskError('')
    setSubmitMessage('')
    try {
      const data = await createTask(token, taskData)
      setTasks((prev) => [
        data.task,
        ...prev.filter((task) => task.id !== data.task.id),
      ])
      setSubmitMessage('Task saved to MongoDB.')
      reset({
        title: '',
        description: '',
        assignedTo: '',
        priority: '',
        dueDate: '',
        status: 'Pending',
      })
    } catch (error) {
      if (error.status === 401) {
        logout()
        navigate('/login', { replace: true })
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
        logout()
        navigate('/login', { replace: true })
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
        logout()
        navigate('/login', { replace: true })
        return
      }
      setTaskError(error.message)
    }
  }

  const controlClassName =
    'flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15'

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-8 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to Dashboard
            </Link>
          </Button>
          <span className="text-sm text-slate-600">
            Active tasks: <span className="font-medium text-slate-900">{tasks.length}</span>
          </span>
        </div>

        <Card>
          <CardHeader className="border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-violet-100 text-violet-700">
                <ClipboardList size={20} aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Create New Task</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Add the details and assign an owner for this task.
                </p>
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
              {errors.title && (
                <p id="title-error" className="text-sm text-red-600">
                  {errors.title.message}
                </p>
              )}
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
              {errors.description && (
                <p id="description-error" className="text-sm text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={isAdmin ? 'assignedTo' : 'assignedEmployee'}>
                  Assigned employee
                </Label>
                {isAdmin ? (
                  <>
                    <select
                      id="assignedTo"
                      className={controlClassName}
                      aria-invalid={Boolean(errors.assignedTo)}
                      aria-describedby={errors.assignedTo ? 'employee-error' : undefined}
                      {...register('assignedTo', { required: 'Please select an employee.' })}
                    >
                      <option value="">Select an employee</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.fullName} ({employee.email})
                        </option>
                      ))}
                    </select>
                    {employeeError && <p className="text-sm text-red-600">{employeeError}</p>}
                    {errors.assignedTo && (
                      <p id="employee-error" className="text-sm text-red-600">
                        {errors.assignedTo.message}
                      </p>
                    )}
                  </>
                ) : (
                  <Input
                    id="assignedEmployee"
                    value={user?.fullName || user?.email || ''}
                    readOnly
                    aria-label="Task assigned to you"
                  />
                )}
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
                {errors.priority && (
                  <p id="priority-error" className="text-sm text-red-600">
                    {errors.priority.message}
                  </p>
                )}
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
                {errors.dueDate && (
                  <p id="due-date-error" className="text-sm text-red-600">
                    {errors.dueDate.message}
                  </p>
                )}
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
                {errors.status && (
                  <p id="status-error" className="text-sm text-red-600">
                    {errors.status.message}
                  </p>
                )}
              </div>
            </div>

            {taskError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{taskError}</p>
            )}
            {submitMessage && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                <span>{submitMessage}</span>
                <Link className="font-medium underline" to="/dashboard">
                  View on Dashboard
                </Link>
              </div>
            )}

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
              <p className="py-4 text-sm text-slate-500">
                No tasks created yet. Add your first task above.
              </p>
            ) : (
              tasks.map((task) => (
                <article
                  key={task.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-slate-900">{task.title}</h3>
                      <Badge
                        className={
                          priorityBadgeClasses[task.priority] || 'bg-slate-100 text-slate-700'
                        }
                      >
                        {task.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{task.description}</p>
                    <p className="text-xs text-slate-500">
                      Assigned to {task.assignedEmployee} · Due {task.dueDate}
                    </p>
                    <TaskComments taskId={task.id} />
                  </div>

                  <div className="flex items-center gap-2 self-start">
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
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
