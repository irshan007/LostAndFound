import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.js'

const serializeUser = (user) => ({
  id: user._id.toString(),
  username: user.username,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  staffId: user.staffId,
  phone: user.phone,
  avatarInitials: user.avatarInitials,
})

/**
 * POST /api/auth/login
 * Validates credentials against MongoDB users collection, compares password hashes with bcrypt,
 * and returns a signed JWT token along with user role and department info.
 */
export const login = async (req, res) => {
  try {
    const { username, identifier, password, endpointRole } = req.body || {}
    const rawIdentifier = typeof username === 'string' ? username : typeof identifier === 'string' ? identifier : ''
    const loginIdentifier = rawIdentifier.trim().toLowerCase()

    if (!loginIdentifier || typeof password !== 'string' || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/email and password are required.',
      })
    }

    const user = await User.findOne({
      $or: [{ username: loginIdentifier }, { email: loginIdentifier }],
    }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      })
    }

    // Optional role constraint check if endpointRole is provided
    if (typeof endpointRole === 'string' && endpointRole.trim()) {
      const normalizedEndpoint = endpointRole === 'depthead' ? 'dept_head' : endpointRole.trim().toLowerCase()
      if (user.role !== normalizedEndpoint && user.role !== endpointRole) {
        return res.status(403).json({
          success: false,
          message: 'Invalid credentials.',
        })
      }
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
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

    const tokenPayload = {
      id: user._id.toString(),
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
    }

    const token = jwt.sign(tokenPayload, jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    })

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: serializeUser(user),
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
    const userId = req.user.id
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid user identifier in token.',
      })
    }

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      })
    }

    return res.status(200).json({
      success: true,
      user: {
        ...serializeUser(user),
        createdAt: user.createdAt,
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
