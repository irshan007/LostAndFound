import { Router } from 'express'
import {
  createUser,
  deleteUser,
  getUsers,
  getDepartments,
} from '../controllers/adminController.js'
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js'

const router = Router()

// Protected User Management: Dept Heads manage student accounts in their department
router.post(
  '/users',
  authenticateToken,
  requireRole(['dept_head']),
  createUser
)

// Protected User Directory Retrieval
router.get(
  '/users',
  authenticateToken,
  requireRole(['dept_head']),
  getUsers
)

// DELETE /api/admin/users/:id - Dept Head removes a student account in their department
router.delete(
  '/users/:id',
  authenticateToken,
  requireRole(['dept_head']),
  deleteUser
)

// Campus Departments List
router.get('/departments', getDepartments)

export default router
