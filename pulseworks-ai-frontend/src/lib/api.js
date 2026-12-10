import axios from 'axios'

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')
).replace(/\/$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

const uploadApiClient = axios.create({
  baseURL: API_BASE_URL,
})

const mockApiClient = axios.create({
  baseURL: 'https://dummyjson.com',
})

export const DEMO_TOKEN = 'pulseworks-demo-token'
const DEMO_TASKS_KEY = 'pulseworks-demo-tasks'

const DEFAULT_DEMO_TASKS = [
  {
    id: 'demo-1',
    title: 'Prepare Q4 product launch brief',
    description: 'Finalize messaging, release checklist, and stakeholder sign-off.',
    assignedEmployee: 'Alex Morgan',
    priority: 'High',
    dueDate: '2026-12-10',
    status: 'In Progress',
  },
  {
    id: 'demo-2',
    title: 'Review onboarding workflow copy',
    description: 'Audit welcome screens and confirm clear calls to action.',
    assignedEmployee: 'Jamie Chen',
    priority: 'Medium',
    dueDate: '2026-12-14',
    status: 'Pending',
  },
  {
    id: 'demo-3',
    title: 'Set up weekly sprint summary template',
    description: 'Standardize metrics and blockers section for Monday syncs.',
    assignedEmployee: 'Taylor Brooks',
    priority: 'Low',
    dueDate: '2026-12-08',
    status: 'Completed',
  },
]

function getDemoTasks() {
  try {
    const raw = window.localStorage.getItem(DEMO_TASKS_KEY)
    if (!raw) {
      window.localStorage.setItem(DEMO_TASKS_KEY, JSON.stringify(DEFAULT_DEMO_TASKS))
      return DEFAULT_DEMO_TASKS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_DEMO_TASKS
  }
}

function saveDemoTasks(tasks) {
  try {
    window.localStorage.setItem(DEMO_TASKS_KEY, JSON.stringify(tasks))
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  try {
    const { data } = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
    return data
  } catch (error) {
    throw normalizeApiError(error)
  }
}

function normalizeApiError(error) {
  if (!axios.isAxiosError(error)) {
    return error
  }

  const apiError = new Error(
    error.response?.data?.error || error.message || 'Request failed. Please try again.',
  )
  apiError.status = error.response?.status
  return apiError
}

export async function fetchMockTasks(signal) {
  const { data } = await mockApiClient.get('/todos', {
    params: { limit: 5 },
    signal,
  })
  return data.todos
}

export function registerUser(payload) {
  return request('/api/auth/register', { method: 'POST', body: payload })
}

export function loginUser(payload) {
  return request('/api/auth/login', { method: 'POST', body: payload })
}

export function fetchLoginAudit(token, page = 1) {
  return request(`/api/admin/login-audit?page=${page}`, { token })
}

export function askTaskAssistant(token, prompt) {
  return request('/api/ai/assistant', { method: 'POST', body: { prompt }, token })
}

export function confirmTaskAssistantAction(token, action) {
  return request('/api/ai/assistant/confirm', {
    method: 'POST',
    body: { action },
    token,
  })
}

export async function getCurrentUser(token) {
  if (token === DEMO_TOKEN) {
    return {
      user: {
        id: 'demo-user',
        fullName: 'Demo Workspace User',
        email: 'demo@pulseworks.ai',
        isDemo: true,
      },
    }
  }
  return request('/api/auth/me', { token })
}

export async function fetchTasks(token) {
  if (token === DEMO_TOKEN) {
    return { tasks: getDemoTasks() }
  }
  return request('/api/tasks', { token })
}

export function fetchTaskAssignees(token) {
  return request('/api/tasks/assignees', { token })
}

export async function createTask(token, taskData) {
  if (token === DEMO_TOKEN) {
    const newTask = {
      id: `demo-${Date.now()}`,
      ...taskData,
    }
    const nextTasks = [newTask, ...getDemoTasks()]
    saveDemoTasks(nextTasks)
    return { task: newTask }
  }
  return request('/api/tasks', { method: 'POST', body: taskData, token })
}

export async function updateTask(token, taskId, updates) {
  if (token === DEMO_TOKEN) {
    const tasks = getDemoTasks()
    const nextTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, ...updates } : task,
    )
    saveDemoTasks(nextTasks)
    const updated = nextTasks.find((task) => task.id === taskId)
    return { task: updated }
  }
  return request(`/api/tasks/${taskId}`, { method: 'PATCH', body: updates, token })
}

export async function deleteTask(token, taskId) {
  if (token === DEMO_TOKEN) {
    const nextTasks = getDemoTasks().filter((task) => task.id !== taskId)
    saveDemoTasks(nextTasks)
    return { ok: true }
  }
  return request(`/api/tasks/${taskId}`, { method: 'DELETE', token })
}

export function fetchNotifications(token) {
  return request('/api/notifications', { token })
}

export function markNotificationRead(token, notificationId) {
  return request(`/api/notifications/${notificationId}/read`, {
    method: 'PATCH',
    token,
  })
}

export function fetchTeamActivity(token) {
  return request('/api/activity', { token })
}

export function fetchTaskComments(token, taskId) {
  return request(`/api/tasks/${taskId}/comments`, { token })
}

export function createTaskComment(token, taskId, content) {
  return request(`/api/tasks/${taskId}/comments`, {
    method: 'POST',
    body: { content },
    token,
  })
}

export function fetchPhotos(token) {
  return request('/api/photos', { token })
}

export async function uploadPhoto(token, file) {
  const formData = new FormData()
  formData.append('photo', file)

  try {
    const { data } = await uploadApiClient.post('/api/photos', formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return data
  } catch (error) {
    throw normalizeApiError(error)
  }
}
