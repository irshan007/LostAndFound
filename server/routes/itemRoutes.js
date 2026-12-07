import { Router } from 'express'
import {
  getAllItems,
  getItemById,
  createItem,
  updateItemStatus,
  deleteItem,
} from '../controllers/itemController.js'
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js'
import { uploadItemImage } from '../middleware/uploadMiddleware.js'

const router = Router()

// Public / Student Routes
router.get('/', getAllItems)
router.get('/:id', getItemById)

// Protected Department Head Routes
router.post(
  '/',
  authenticateToken,
  requireRole(['dept_head']),
  uploadItemImage,
  createItem
)

router.put(
  '/:id/status',
  authenticateToken,
  requireRole(['dept_head']),
  updateItemStatus
)

router.delete(
  '/:id',
  authenticateToken,
  requireRole(['dept_head']),
  deleteItem
)

export default router
