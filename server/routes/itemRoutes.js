import { Router } from 'express'
import {
  getAllItems,
  getItemById,
  createItem,
  updateItemStatus,
  deleteItem,
} from '../controllers/itemController.js'
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js'

const router = Router()

// Public / Student Routes
router.get('/', getAllItems)
router.get('/:id', getItemById)

// Protected Custodian & Admin Routes
router.post(
  '/',
  authenticateToken,
  requireRole(['super_admin', 'dept_head']),
  createItem
)

router.put(
  '/:id/status',
  authenticateToken,
  requireRole(['super_admin', 'dept_head']),
  updateItemStatus
)

router.delete(
  '/:id',
  authenticateToken,
  requireRole(['super_admin', 'dept_head']),
  deleteItem
)

export default router
