import { Router } from 'express'
import { login, getMe } from '../controllers/authController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'

const router = Router()

// Public login endpoint
router.post('/login', login)

// Protected user verification endpoint
router.get('/me', authenticateToken, getMe)

export default router
