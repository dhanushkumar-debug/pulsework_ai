import express from 'express'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { LoginAuditLog } from '../models/LoginAuditLog.js'

const router = express.Router()
const RETENTION_DAYS = 30
const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000
const PAGE_SIZE = 100

router.use(requireAuth, requireAdmin)

router.get('/login-audit', async (req, res) => {
  const page = Number(req.query.page ?? 1)
  if (!Number.isSafeInteger(page) || page < 1) {
    return res.status(400).json({ error: 'Page must be a positive integer.' })
  }

  try {
    const filter = { createdAt: { $gte: new Date(Date.now() - RETENTION_MS) } }
    const [records, total] = await Promise.all([
      LoginAuditLog.find(filter)
        .select('email fullName outcome createdAt')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      LoginAuditLog.countDocuments(filter),
    ])

    return res.json({
      logs: records.map((record) => ({
        id: record._id.toString(),
        email: record.email || '',
        fullName: record.fullName || '',
        outcome: record.outcome,
        createdAt: record.createdAt,
      })),
      page,
      pageSize: PAGE_SIZE,
      total,
    })
  } catch (error) {
    console.error('List login audit logs error:', error)
    return res.status(500).json({ error: 'Unable to load login history.' })
  }
})

export default router
