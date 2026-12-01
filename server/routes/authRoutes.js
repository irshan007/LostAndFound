import { Router } from 'express'
import { login, getMe } from '../controllers/authController.js'
import { authenticateToken } from '../middleware/authMiddleware.js'
import { loginRateLimit } from '../middleware/rateLimitMiddleware.js'

const router = Router()

// Public login endpoint (rate-limited)
router.post('/login', loginRateLimit, login)

// Protected user verification endpoint
router.get('/me', authenticateToken, getMe)

export default router
