import express from 'express'
import mongoose from 'mongoose'
import {
  getConfiguredAdminEmail,
  isAdminUser,
  requireAdmin,
  requireAuth,
} from '../middleware/auth.js'
import { TASK_PRIORITIES, TASK_STATUSES, Task } from '../models/Task.js'
import { User } from '../models/User.js'

const router = express.Router()

router.use(requireAuth)

function isValidDueDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function serializeTask(task) {
  const assignee =
    task.assignedTo && typeof task.assignedTo === 'object' && task.assignedTo._id
      ? task.assignedTo
      : null
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    assignedEmployee: assignee?.fullName || task.assignedEmployee,
    assignedEmail: assignee?.email || '',
    assignedTo: assignee?._id?.toString() || task.assignedTo?.toString() || '',
    priority: task.priority,
    dueDate: task.dueDate,
    status: task.status,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

async function findEmployee(userId) {
  if (!mongoose.isValidObjectId(userId)) return null
  const employee = await User.findById(userId).select('fullName email').lean()
  return isAdminUser(employee) ? null : employee
}

router.get('/assignees', requireAdmin, async (_req, res) => {
  try {
    const adminEmail = getConfiguredAdminEmail()
    const employees = await User.find(adminEmail ? { email: { $ne: adminEmail } } : {})
      .select('fullName email')
      .sort({ fullName: 1 })
      .lean()
    return res.json({
      employees: employees.map((employee) => ({
        id: employee._id.toString(),
        fullName: employee.fullName,
        email: employee.email,
      })),
    })
  } catch (error) {
    console.error('List task assignees error:', error)
    return res.status(500).json({ error: 'Unable to load employees.' })
  }
})

router.get('/', async (_req, res) => {
  try {
    const tasks = await Task.find({})
      .populate('assignedTo', 'fullName email')
      .sort({ createdAt: -1 })
      .lean()
    return res.json({ tasks: tasks.map(serializeTask) })
  } catch (error) {
    console.error('List tasks error:', error)
    return res.status(500).json({ error: 'Unable to load tasks.' })
  }
})

router.post('/', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const priority = typeof body.priority === 'string' ? body.priority.trim() : ''
    const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim() : ''
    const status = typeof body.status === 'string' ? body.status.trim() : 'Pending'

    if (!title || title.length > 200 || !description || description.length > 2000 || !dueDate) {
      return res.status(400).json({ error: 'Enter a title, description, and due date.' })
    }
    if (!isValidDueDate(dueDate)) {
      return res.status(400).json({ error: 'Enter a valid due date.' })
    }
    if (!TASK_PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority value.' })
    }
    if (!TASK_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' })
    }

    const assignee =
      req.userRole === 'admin'
        ? await findEmployee(body.assignedTo)
        : req.authenticatedUser
    if (!assignee) {
      return res.status(400).json({ error: 'Select a valid employee for this task.' })
    }

    const task = await Task.create({
      title,
      description,
      assignedEmployee: assignee.fullName,
      assignedTo: assignee._id,
      priority,
      dueDate,
      status,
      createdBy: req.userId,
    })

    return res.status(201).json({
      task: serializeTask({
        ...task.toObject(),
        assignedTo: assignee,
      }),
    })
  } catch (error) {
    console.error('Create task error:', error)
    return res.status(500).json({ error: 'Unable to create task.' })
  }
})

router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task id.' })
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {}
    if (
      req.userRole !== 'admin' &&
      Object.keys(body).some((field) => field !== 'status')
    ) {
      return res.status(403).json({ error: 'Employees can only update their own task status.' })
    }

    const updates = {}
    if ('title' in body) {
      if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 200) {
        return res.status(400).json({ error: 'Task title must be between 1 and 200 characters.' })
      }
      updates.title = body.title.trim()
    }
    if ('description' in body) {
      if (
        typeof body.description !== 'string' ||
        !body.description.trim() ||
        body.description.trim().length > 2000
      ) {
        return res.status(400).json({ error: 'Task description must be between 1 and 2000 characters.' })
      }
      updates.description = body.description.trim()
    }
    if ('status' in body) {
      if (typeof body.status !== 'string' || !TASK_STATUSES.includes(body.status.trim())) {
        return res.status(400).json({ error: 'Invalid status value.' })
      }
      updates.status = body.status.trim()
    }
    if ('priority' in body) {
      if (typeof body.priority !== 'string' || !TASK_PRIORITIES.includes(body.priority.trim())) {
        return res.status(400).json({ error: 'Invalid priority value.' })
      }
      updates.priority = body.priority.trim()
    }
    if ('dueDate' in body) {
      if (!isValidDueDate(body.dueDate)) {
        return res.status(400).json({ error: 'Enter a valid due date.' })
      }
      updates.dueDate = body.dueDate
    }
    if ('assignedTo' in body && req.userRole === 'admin') {
      const assignee = await findEmployee(body.assignedTo)
      if (!assignee) {
        return res.status(400).json({ error: 'Select a valid employee for this task.' })
      }
      updates.assignedTo = assignee._id
      updates.assignedEmployee = assignee.fullName
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' })
    }

    const filter = { _id: id }
    if (req.userRole !== 'admin') filter.assignedTo = req.userId
    const task = await Task.findOneAndUpdate(
      filter,
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    )
      .populate('assignedTo', 'fullName email')
      .lean()

    if (!task) {
      return res.status(404).json({ error: 'Task not found or you cannot update it.' })
    }

    return res.json({ task: serializeTask(task) })
  } catch (error) {
    console.error('Update task error:', error)
    return res.status(500).json({ error: 'Unable to update task.' })
  }
})

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task id.' })
    }

    const deleted = await Task.findByIdAndDelete(id).lean()
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found.' })
    }

    return res.json({ ok: true })
  } catch (error) {
    console.error('Delete task error:', error)
    return res.status(500).json({ error: 'Unable to delete task.' })
  }
})

export default router
