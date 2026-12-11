import { Image, PlusCircle } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

function tabClass({ isActive }) {
  return `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-violet-100 text-violet-700'
      : 'text-slate-600 hover:bg-white hover:text-slate-900'
  }`
}

export function CreateTaskWorkspaceLayout() {
  return (
    <>
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
        <nav className="mx-auto flex max-w-6xl gap-2" aria-label="Create task section">
          <NavLink to="/create-task" end className={tabClass}>
            <PlusCircle size={16} aria-hidden="true" />
            Create Task
          </NavLink>
          <NavLink to="/create-task/photos" className={tabClass}>
            <Image size={16} aria-hidden="true" />
            Photos
          </NavLink>
        </nav>
      </div>
      <Outlet />
    </>
  )
}
