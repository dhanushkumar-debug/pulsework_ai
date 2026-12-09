import express from 'express'
import mongoose from 'mongoose'
import { requireAuth } from '../middleware/auth.js'
import { Notification } from '../models/Notification.js'
import { TeamActivity } from '../models/TeamActivity.js'
import { serializeActivity, serializeNotification } from '../services/realtime.js'

const router = express.Router()

router.use(requireAuth)

router.get('/notifications', async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50).lean(),
      Notification.countDocuments({ userId: req.userId, readAt: null }),
    ])
    return res.json({
      notifications: notifications.map(serializeNotification),
      unreadCount,
    })
  } catch (error) {
    console.error('List notifications error:', error)
    return res.status(500).json({ error: 'Unable to load notifications.' })
  }
})

router.patch('/notifications/:id/read', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid notification id.' })
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: { readAt: new Date() } },
      { returnDocument: 'after' },
    ).lean()
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found.' })
    }
    return res.json({ notification: serializeNotification(notification) })
  } catch (error) {
    console.error('Mark notification read error:', error)
    return res.status(500).json({ error: 'Unable to update notification.' })
  }
})

router.get('/activity', async (_req, res) => {
  try {
    const activities = await TeamActivity.find({})
      .sort({ createdAt: -1 })
      .limit(30)
      .lean()
    return res.json({ activities: activities.map(serializeActivity) })
  } catch (error) {
    console.error('List team activity error:', error)
    return res.status(500).json({ error: 'Unable to load team activity.' })
  }
})

export default router
