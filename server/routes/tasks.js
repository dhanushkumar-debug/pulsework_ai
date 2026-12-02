import express from 'express'
import mongoose from 'mongoose'
import { requireAuth } from '../middleware/auth.js'
import { TASK_PRIORITIES, TASK_STATUSES, Task } from '../models/Task.js'

const router = express.Router()

router.use(requireAuth)

function serializeTask(task) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    assignedEmployee: task.assignedEmployee,
    priority: task.priority,
    dueDate: task.dueDate,
    status: task.status,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ createdBy: req.userId }).sort({ createdAt: -1 }).lean()
    return res.json({ tasks: tasks.map(serializeTask) })
  } catch (error) {
    console.error('List tasks error:', error)
    return res.status(500).json({ error: 'Unable to load tasks.' })
  }
})

router.post('/', async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : ''
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : ''
    const assignedEmployee =
      typeof req.body.assignedEmployee === 'string' ? req.body.assignedEmployee.trim() : ''
    const priority = typeof req.body.priority === 'string' ? req.body.priority.trim() : ''
    const dueDate = typeof req.body.dueDate === 'string' ? req.body.dueDate.trim() : ''
    const status = typeof req.body.status === 'string' ? req.body.status.trim() : 'Pending'

    if (!title || !description || !assignedEmployee || !dueDate) {
      return res.status(400).json({ error: 'All task fields are required.' })
    }
    if (!TASK_PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority value.' })
    }
    if (!TASK_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' })
    }

    const task = await Task.create({
      title,
      description,
      assignedEmployee,
      priority,
      dueDate,
      status,
      createdBy: req.userId,
    })

    return res.status(201).json({ task: serializeTask(task) })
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

    const updates = {}
    if (typeof req.body.status === 'string') {
      const nextStatus = req.body.status.trim()
      if (!TASK_STATUSES.includes(nextStatus)) {
        return res.status(400).json({ error: 'Invalid status value.' })
      }
      updates.status = nextStatus
    }
    if (typeof req.body.priority === 'string') {
      const nextPriority = req.body.priority.trim()
      if (!TASK_PRIORITIES.includes(nextPriority)) {
        return res.status(400).json({ error: 'Invalid priority value.' })
      }
      updates.priority = nextPriority
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' })
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, createdBy: req.userId },
      { $set: updates },
      { new: true },
    ).lean()

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' })
    }

    return res.json({ task: serializeTask(task) })
  } catch (error) {
    console.error('Update task error:', error)
    return res.status(500).json({ error: 'Unable to update task.' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid task id.' })
    }

    const deleted = await Task.findOneAndDelete({ _id: id, createdBy: req.userId }).lean()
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
