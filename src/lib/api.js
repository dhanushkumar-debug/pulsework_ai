const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || 'Request failed. Please try again.')
    error.status = response.status
    throw error
  }

  return data
}

export function registerUser(payload) {
  return request('/api/auth/register', { method: 'POST', body: payload })
}

export function loginUser(payload) {
  return request('/api/auth/login', { method: 'POST', body: payload })
}

export function getCurrentUser(token) {
  return request('/api/auth/me', { token })
}

export function fetchTasks(token) {
  return request('/api/tasks', { token })
}

export function createTask(token, taskData) {
  return request('/api/tasks', { method: 'POST', body: taskData, token })
}

export function updateTask(token, taskId, updates) {
  return request(`/api/tasks/${taskId}`, { method: 'PATCH', body: updates, token })
}

export function deleteTask(token, taskId) {
  return request(`/api/tasks/${taskId}`, { method: 'DELETE', token })
}
