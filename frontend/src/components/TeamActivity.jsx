import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { fetchTeamActivity } from '../lib/api'

function mergeActivity(current, incoming) {
  const items = new Map(current.map((activity) => [activity.id, activity]))
  incoming.forEach((activity) => items.set(activity.id, activity))
  return [...items.values()]
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
    .slice(0, 30)
}

export function TeamActivity() {
  const { token, socket } = useAuth()
  const [activities, setActivities] = useState([])
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    fetchTeamActivity(token)
      .then((data) => {
        if (active) {
          setActivities((current) => mergeActivity(current, data.activities))
        }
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
    const handleActivity = (activity) => {
      setActivities((current) => mergeActivity(current, [activity]))
    }
    socket.on('team_activity', handleActivity)
    return () => socket.off('team_activity', handleActivity)
  }, [socket])

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold tracking-tight text-slate-900">Team Activity</h2>
      {errorMessage && <p className="mt-2 text-sm text-red-700">{errorMessage}</p>}
      {activities.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Recent team updates will appear here.</p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-100">
          {activities.slice(0, 8).map((activity) => (
            <li key={activity.id} className="py-2.5">
              <p className="text-sm text-slate-700">{activity.message}</p>
              <time className="mt-1 block text-xs text-slate-400">
                {new Date(activity.createdAt).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
