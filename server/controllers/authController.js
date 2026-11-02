import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../config/db.js'

/**
 * POST /api/auth/login
 * Validates credentials against MySQL users table, compares password hashes with bcrypt,
 * and returns a signed JWT token along with user role and department info.
 */
export const login = async (req, res) => {
  try {
    const { username, identifier, password, endpointRole } = req.body
    const loginIdentifier = (username || identifier || '').trim()

    if (!loginIdentifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/email and password are required.',
      })
    }

    // Query user by username or email (case-insensitive)
    const result = await query(
      `SELECT id, username, name, email, password, role, department, staff_id, phone, avatar_initials
       FROM users
       WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)
       LIMIT 1`,
      [loginIdentifier, loginIdentifier]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      })
    }

    const user = result.rows[0]

    // Optional role constraint check if endpointRole is provided
    if (endpointRole) {
      const normalizedEndpoint =
        endpointRole === 'superadmin' ? 'super_admin' : endpointRole === 'depthead' ? 'dept_head' : endpointRole
      if (user.role !== normalizedEndpoint && user.role !== endpointRole) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Account is not registered for role '${endpointRole}'.`,
        })
      }
    }

    // Compare bcrypt password hash
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      })
    }

    // Sign JWT
    const tokenPayload = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    }

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'campus_lost_and_found_jwt_secret_key_2026_super_secure!',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    )

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        staffId: user.staff_id,
        phone: user.phone,
        avatarInitials: user.avatar_initials,
      },
    })
  } catch (error) {
    console.error('Error in auth login controller:', error)
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.',
    })
  }
}

/**
 * GET /api/auth/me
 * Returns authenticated user's profile verified by authMiddleware
 */
export const getMe = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, username, name, email, role, department, staff_id, phone, avatar_initials, created_at
       FROM users
       WHERE id = ?`,
      [req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      })
    }

    const user = result.rows[0]
    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        staffId: user.staff_id,
        phone: user.phone,
        avatarInitials: user.avatar_initials,
        createdAt: user.created_at,
      },
    })
  } catch (error) {
    console.error('Error in getMe controller:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve current user profile.',
    })
  }
}
