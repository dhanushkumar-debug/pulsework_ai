import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { getJwtSecret, getUserRole } from '../middleware/auth.js'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'
import { saveTaskComment, setRealtimeServer, WORKSPACE_ROOM } from '../services/realtime.js'

function acknowledge(callback, response) {
  if (typeof callback === 'function') callback(response)
}

export function initializeSocketServer(httpServer, allowedOrigins) {
  const io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true)
        }
        return callback(new Error('Origin not allowed by CORS'))
      },
      methods: ['GET', 'POST'],
    },
  })

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token
    if (typeof token !== 'string' || !token) {
      return next(new Error('Authentication required.'))
    }

    let payload
    try {
      payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
    } catch {
      return next(new Error('Session expired or invalid.'))
    }

    if (typeof payload.sub !== 'string' || !mongoose.isValidObjectId(payload.sub)) {
      return next(new Error('Session expired or invalid.'))
    }

    let user
    try {
      user = await User.findById(payload.sub).select('fullName email').lean()
    } catch (error) {
      console.error('Socket authentication lookup error:', error)
      return next(new Error('Unable to verify account right now.'))
    }
    if (!user) {
      return next(new Error('Session expired or invalid.'))
    }

    socket.data.user = {
      id: user._id.toString(),
      fullName: user.fullName,
      role: getUserRole(user),
      _id: user._id,
    }
    return next()
  })

  io.on('connection', (socket) => {
    const userRoom = `user:${socket.data.user.id}`
    socket.join([userRoom, WORKSPACE_ROOM])

    socket.on('join_team', (callback) => {
      socket.join(WORKSPACE_ROOM)
      acknowledge(callback, { ok: true })
    })

    socket.on('join_task', async (payload, callback) => {
      const taskId = payload?.taskId
      if (typeof taskId !== 'string' || !mongoose.isValidObjectId(taskId)) {
        return acknowledge(callback, { ok: false, error: 'Invalid task id.' })
      }
      try {
        if (!(await Task.exists({ _id: taskId }))) {
          return acknowledge(callback, { ok: false, error: 'Task not found.' })
        }
        await socket.join(`task:${taskId}`)
        return acknowledge(callback, { ok: true })
      } catch (error) {
        console.error('Socket task room error:', error)
        return acknowledge(callback, { ok: false, error: 'Unable to join task room.' })
      }
    })

    socket.on('leave_task', (payload, callback) => {
      const taskId = payload?.taskId
      if (typeof taskId !== 'string' || !mongoose.isValidObjectId(taskId)) {
        return acknowledge(callback, { ok: false, error: 'Invalid task id.' })
      }
      socket.leave(`task:${taskId}`)
      return acknowledge(callback, { ok: true })
    })

    socket.on('send_comment', async (payload, callback) => {
      const taskId = payload?.taskId
      const content = typeof payload?.content === 'string' ? payload.content.trim() : ''
      if (typeof taskId !== 'string' || !mongoose.isValidObjectId(taskId)) {
        return acknowledge(callback, { ok: false, error: 'Invalid task id.' })
      }
      if (!content || content.length > 2000) {
        return acknowledge(callback, { ok: false, error: 'Comment must be between 1 and 2000 characters.' })
      }

      try {
        const comment = await saveTaskComment({
          taskId,
          author: socket.data.user,
          content,
        })
        return acknowledge(callback, { ok: true, comment })
      } catch (error) {
        if (error.statusCode === 404) {
          return acknowledge(callback, { ok: false, error: error.message })
        }
        console.error('Socket comment error:', error)
        return acknowledge(callback, { ok: false, error: 'Unable to save comment.' })
      }
    })
  })

  setRealtimeServer(io)
  return io
}
