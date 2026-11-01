import { Router } from 'express'
import {
  createUser,
  deleteUser,
  getUsers,
  getDepartments,
} from '../controllers/adminController.js'
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js'

const router = Router()

// Protected User Management: Super Admins can create Dept Heads; Dept Heads can create Students
router.post(
  '/users',
  authenticateToken,
  requireRole(['super_admin', 'dept_head']),
  createUser
)

// Protected User Directory Retrieval
router.get(
  '/users',
  authenticateToken,
  requireRole(['super_admin', 'dept_head']),
  getUsers
)

// DELETE /api/admin/users/:id - Super Admin removes a department head or user
router.delete(
  '/users/:id',
  authenticateToken,
  requireRole(['super_admin']),
  deleteUser
)

// Campus Departments List
router.get('/departments', getDepartments)

export default router
