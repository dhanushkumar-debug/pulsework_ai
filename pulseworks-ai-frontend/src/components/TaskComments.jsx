import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { createTaskComment, fetchTaskComments } from '../lib/api'
import { Button, Input } from './ui'

function mergeComments(current, incoming) {
  const byId = new Map(current.map((comment) => [comment.id, comment]))
  incoming.forEach((comment) => byId.set(comment.id, comment))
  return [...byId.values()].sort(
    (first, second) => new Date(first.createdAt) - new Date(second.createdAt),
  )
}

export function TaskComments({ taskId }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <details className="pt-1" onToggle={(event) => setIsOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer text-xs font-medium text-violet-700">Comments</summary>
      {isOpen && <TaskCommentsContent taskId={taskId} />}
    </details>
  )
}

function TaskCommentsContent({ taskId }) {
  const { token, socket, user } = useAuth()
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const addComment = useCallback((comment) => {
    setComments((current) => mergeComments(current, [comment]))
  }, [])

  useEffect(() => {
    let active = true
    fetchTaskComments(token, taskId)
      .then((data) => {
        if (active) {
          setComments((current) => mergeComments(current, data.comments))
        }
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [taskId, token])

  useEffect(() => {
    if (!socket) return undefined

    function joinTask() {
      socket.emit('join_task', { taskId }, (response) => {
        if (!response?.ok) setErrorMessage(response?.error || 'Unable to join task comments.')
      })
    }

    socket.on('new_comment', addComment)
    socket.on('connect', joinTask)
    if (socket.connected) joinTask()

    return () => {
      socket.off('new_comment', addComment)
      socket.off('connect', joinTask)
      if (socket.connected) socket.emit('leave_task', { taskId })
    }
  }, [socket, taskId, addComment])

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = content.trim()
    if (!trimmed || isSending) return

    setIsSending(true)
    setErrorMessage('')
    try {
      if (socket?.connected) {
        const response = await new Promise((resolve, reject) => {
          socket.timeout(10000).emit(
            'send_comment',
            { taskId, content: trimmed },
            (timeoutError, result) => {
              if (timeoutError) {
                reject(new Error('Comment request timed out. Check your connection and try again.'))
              } else if (result?.ok) {
                resolve(result)
              } else {
                reject(new Error(result?.error || 'Unable to save comment.'))
              }
            },
          )
        })
        addComment(response.comment)
      } else {
        const data = await createTaskComment(token, taskId, trimmed)
        addComment(data.comment)
      }
      setContent('')
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
      <h4 className="text-sm font-semibold text-slate-800">Task comments</h4>
      {isLoading ? (
        <p className="py-3 text-xs text-slate-500">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="py-3 text-xs text-slate-500">No comments yet.</p>
      ) : (
        <ol className="my-2 max-h-56 divide-y divide-slate-100 overflow-y-auto">
          {comments.map((comment) => (
            <li key={comment.id} className="py-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-800">
                  {comment.author.id === user?.id ? 'You' : comment.author.fullName}
                </span>
                <time className="text-[11px] text-slate-400">
                  {new Date(comment.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{comment.content}</p>
            </li>
          ))}
        </ol>
      )}
      {errorMessage && <p className="mb-2 text-xs text-red-700">{errorMessage}</p>}
      <form className="flex gap-2" onSubmit={handleSubmit}>
        <Input
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          aria-label="Write a task comment"
          maxLength={2000}
          required
        />
        <Button type="submit" size="sm" disabled={isSending || !content.trim()}>
          {isSending ? 'Sending...' : 'Send'}
        </Button>
      </form>
    </section>
  )
}
