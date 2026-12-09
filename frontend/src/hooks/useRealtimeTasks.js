import { useCallback, useEffect } from 'react'

const TASK_EVENTS = [
  'task_created',
  'task_assigned',
  'task_updated',
  'task_status_changed',
]

export function useRealtimeTasks(socket, setTasks) {
  const upsertTask = useCallback(
    ({ task }) => {
      if (!task?.id) return
      setTasks((current) => {
        const exists = current.some((item) => item.id === task.id)
        return exists
          ? current.map((item) => (item.id === task.id ? task : item))
          : [task, ...current]
      })
    },
    [setTasks],
  )

  const removeTask = useCallback(
    ({ taskId }) => {
      setTasks((current) => current.filter((task) => task.id !== taskId))
    },
    [setTasks],
  )

  useEffect(() => {
    if (!socket) return undefined

    TASK_EVENTS.forEach((event) => socket.on(event, upsertTask))
    socket.on('task_deleted', removeTask)
    return () => {
      TASK_EVENTS.forEach((event) => socket.off(event, upsertTask))
      socket.off('task_deleted', removeTask)
    }
  }, [socket, upsertTask, removeTask])
}
