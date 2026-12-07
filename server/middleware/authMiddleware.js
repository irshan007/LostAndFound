import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const normalizeRole = (role) => {
  if (!role || typeof role !== 'string') return ''
  const r = role.toLowerCase().trim()
  if (r === 'depthead') return 'dept_head'
  return r
}

/**
 * Middleware to authenticate and verify incoming JWT tokens
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization']
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.',
    })
  }

  const jwtSecret = process.env.JWT_SECRET
  if (!jwtSecret) {
    console.error('JWT_SECRET is not configured.')
    return res.status(500).json({
      success: false,
      message: 'Server authentication is misconfigured.',
    })
  }

  try {
    const decoded = jwt.verify(token, jwtSecret)
    const normalizedRole = normalizeRole(decoded.role)
    if (!['dept_head', 'student'].includes(normalizedRole)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      })
    }
    req.user = {
      id: decoded.id,
      username: decoded.username,
      name: decoded.name,
      email: decoded.email,
      role: normalizedRole,
      department: decoded.department,
    }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication token has expired. Please log in again.',
      })
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    })
  }
}

/**
 * Higher-order middleware for role-based access control (RBAC)
 * @param {string[]} allowedRoles - Array of roles permitted (e.g. ['super_admin', 'dept_head'])
 */
export const requireRole = (allowedRoles = []) => {
  const normalizedAllowed = allowedRoles.map(normalizeRole)

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required before checking authorization.',
      })
    }

    const userRole = normalizeRole(req.user.role)

    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${allowedRoles.join(', ')}]. Your current role is '${req.user.role}'.`,
      })
    }

    next()
  }
}

export default {
  authenticateToken,
  requireRole,
}
