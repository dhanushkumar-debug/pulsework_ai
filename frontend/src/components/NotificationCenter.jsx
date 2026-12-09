import { useEffect, useState } from 'react'
import { Bell, Check } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { fetchNotifications, markNotificationRead } from '../lib/api'

function mergeNotifications(current, incoming) {
  const byId = new Map(current.map((notification) => [notification.id, notification]))
  incoming.forEach((notification) => byId.set(notification.id, notification))
  return [...byId.values()].sort(
    (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
  )
}

export function NotificationCenter() {
  const { token, socket } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    fetchNotifications(token)
      .then((data) => {
        if (!active) return
        setNotifications((current) => mergeNotifications(current, data.notifications))
        setUnreadCount((current) => Math.max(current, data.unreadCount))
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message)
      })

    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    if (!socket) return undefined

    function handleNotification(notification) {
      setNotifications((current) => {
        const isNew = !current.some((item) => item.id === notification.id)
        if (isNew && !notification.readAt) {
          setUnreadCount((count) => count + 1)
        }
        return mergeNotifications(current, [notification])
      })
    }

    socket.on('new_notification', handleNotification)
    return () => socket.off('new_notification', handleNotification)
  }, [socket])

  async function handleMarkRead(notification) {
    if (notification.readAt) return
    setErrorMessage('')
    try {
      const data = await markNotificationRead(token, notification.id)
      setNotifications((current) =>
        current.map((item) => (item.id === notification.id ? data.notification : item)),
      )
      setUnreadCount((count) => Math.max(0, count - 1))
    } catch (error) {
      setErrorMessage(error.message)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="relative inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Bell size={17} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-violet-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="absolute right-0 top-11 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
          aria-label="Notifications"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-1 pb-2">
            <h2 className="font-semibold text-slate-900">Notifications</h2>
            <span className="text-xs text-slate-500">{unreadCount} unread</span>
          </div>
          {errorMessage && (
            <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">{errorMessage}</p>
          )}
          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-1 py-5 text-sm text-slate-500">You are all caught up.</p>
            ) : (
              notifications.map((notification) => (
                <article key={notification.id} className="flex gap-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900">{notification.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{notification.message}</p>
                    <time className="mt-1 block text-[11px] text-slate-400">
                      {new Date(notification.createdAt).toLocaleString()}
                    </time>
                  </div>
                  {!notification.readAt && (
                    <button
                      type="button"
                      className="h-7 shrink-0 rounded-md p-1.5 text-violet-700 hover:bg-violet-50"
                      aria-label={`Mark ${notification.title} as read`}
                      onClick={() => handleMarkRead(notification)}
                    >
                      <Check size={14} aria-hidden="true" />
                    </button>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  )
}
