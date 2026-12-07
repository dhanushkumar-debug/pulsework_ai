import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Check, LoaderCircle, Send, Sparkles, X } from 'lucide-react'
import { Button, Card, CardHeader } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { askTaskAssistant, confirmTaskAssistantAction } from '../lib/api'

const initialMessages = [
  {
    role: 'assistant',
    content:
      'I can find tasks by status, priority, assignee, or due date, and help with task changes allowed for your role. I’ll ask you to confirm before making any change.',
  },
]

const fieldLabels = {
  title: 'Title',
  description: 'Description',
  assignedEmployee: 'Assignee',
  assignedTo: 'Assignee',
  priority: 'Priority',
  dueDate: 'Due date',
  status: 'Status',
}

function getActionLabel(action) {
  if (action.type === 'create') return `Create “${action.task.title}”`
  if (action.type === 'delete') {
    return `Delete “${action.currentTask?.title || 'selected task'}”`
  }
  return `Update “${action.currentTask?.title || 'selected task'}”`
}

function getActionDetails(action) {
  if (action.type === 'delete') {
    return [action.currentTask?.description].filter(Boolean)
  }

  const fields = action.type === 'create' ? action.task : action.updates
  return Object.entries(fields).map(
    ([field, value]) => `${fieldLabels[field] || field}: ${value}`,
  )
}

export function TaskAssistantPage() {
  const { token, user, logout } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState(initialMessages)
  const [prompt, setPrompt] = useState('')
  const [pendingAction, setPendingAction] = useState(null)
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const instruction = prompt.trim()
    if (!instruction || isSending || isConfirming || pendingAction) return

    setPrompt('')
    setError('')
    setMessages((current) => [...current, { role: 'user', content: instruction }])
    setIsSending(true)

    try {
      const data = await askTaskAssistant(token, instruction)
      setMessages((current) => [...current, { role: 'assistant', content: data.message }])
      setPendingAction(data.action)
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      setError(requestError.message)
    } finally {
      setIsSending(false)
    }
  }

  async function handleConfirm() {
    if (!pendingAction || isConfirming) return

    setError('')
    setIsConfirming(true)
    try {
      const data = await confirmTaskAssistantAction(token, pendingAction)
      const result =
        data.action === 'delete'
          ? `Deleted “${data.task.title}”.`
          : `${data.action === 'create' ? 'Created' : 'Updated'} “${data.task.title}”.`
      setMessages((current) => [...current, { role: 'assistant', content: result }])
      setPendingAction(null)
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }
      setError(requestError.message)
    } finally {
      setIsConfirming(false)
    }
  }

  function handleCancel() {
    setPendingAction(null)
    setMessages((current) => [
      ...current,
      { role: 'assistant', content: 'No changes were made.' },
    ])
    setError('')
  }

  const isBusy = isSending || isConfirming

  return (
    <div className="min-h-[calc(100vh-8.5rem)] bg-slate-50 px-4 py-8 text-slate-900 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader className="border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-violet-100 text-violet-700">
                <Sparkles size={20} aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Task Assistant</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Ask about saved tasks or tell the assistant what task change to make.
                </p>
              </div>
            </div>
          </CardHeader>

          {user?.isDemo ? (
            <div className="p-6">
              <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                The AI assistant works with your saved workspace. Sign in with a registered
                account to use it.
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[55vh] min-h-72 space-y-4 overflow-y-auto p-6" aria-live="polite">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-700">
                        <Bot size={16} aria-hidden="true" />
                      </span>
                    )}
                    <p
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                        message.role === 'user'
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {message.content}
                    </p>
                  </div>
                ))}
                {isSending && (
                  <p className="flex items-center gap-2 pl-11 text-sm text-slate-500">
                    <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                    Checking your tasks...
                  </p>
                )}
              </div>

              {pendingAction && (
                <div className="mx-6 mb-5 rounded-xl border border-violet-200 bg-violet-50 p-4">
                  <h2 className="font-medium text-slate-900">Confirm this change</h2>
                  <p className="mt-1 text-sm text-violet-800">{getActionLabel(pendingAction)}</p>
                  <ul className="mt-3 space-y-1 text-sm text-slate-700">
                    {getActionDetails(pendingAction).map((detail) => (
                      <li key={detail} className="break-words">
                        {detail}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" size="sm" disabled={isConfirming} onClick={handleConfirm}>
                      <Check size={15} aria-hidden="true" />
                      {isConfirming ? 'Applying...' : 'Confirm change'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isConfirming}
                      onClick={handleCancel}
                    >
                      <X size={15} aria-hidden="true" />
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              <form className="border-t border-slate-100 p-4 sm:p-6" onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="assistant-prompt">
                  Ask the task assistant
                </label>
                <div className="flex items-end gap-2">
                  <textarea
                    id="assistant-prompt"
                    rows={2}
                    maxLength={2000}
                    value={prompt}
                    disabled={Boolean(pendingAction) || isBusy}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="e.g. Show me all tasks that are in progress"
                    className="min-h-12 flex-1 resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:bg-slate-100"
                  />
                  <Button
                    type="submit"
                    aria-label="Send instruction"
                    disabled={!prompt.trim() || Boolean(pendingAction) || isBusy}
                  >
                    <Send size={16} aria-hidden="true" />
                  </Button>
                </div>
                {error && (
                  <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
