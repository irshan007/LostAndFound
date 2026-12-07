import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Item from '../models/Item.js'
import Department from '../models/Department.js'

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const asString = (val) => (typeof val === 'string' ? val.trim() : '')

const serializeAdminUser = (user) => ({
  id: user._id.toString(),
  username: user.username,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  staffId: user.staffId,
  phone: user.phone,
  avatarInitials: user.avatarInitials,
  createdAt: user.createdAt,
})

/**
 * POST /api/admin/users
 * Protected route (Super Admin & Dept Heads) to provision new users with hashed passwords
 */
export const createUser = async (req, res) => {
  try {
    const { name, username, password, role, staffId, phone, email } = req.body || {}
    const cleanName = asString(name)
    const cleanUsernameInput = asString(username)

    if (!cleanName) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.',
      })
    }

    if (!cleanUsernameInput) {
      return res.status(400).json({
        success: false,
        message: 'Username is required.',
      })
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      })
    }

    const cleanUsername = cleanUsernameInput.toLowerCase()
    const targetDept = (req.user?.department || 'General').trim()

    const requestedRole = asString(role).toLowerCase()
    if (requestedRole && requestedRole !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Department Heads can only create student accounts.',
      })
    }
    const targetRole = 'student'

    const cleanEmail = (asString(email) || `${cleanUsername}@campus.edu`).toLowerCase()

    const duplicate = await User.findOne({
      $or: [{ username: cleanUsername }, { email: cleanEmail }],
    }).select('_id')

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A user account with this username or email already exists.',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const initials = cleanName
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const newUser = await User.create({
      username: cleanUsername,
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: targetRole,
      department: targetDept,
      staffId: asString(staffId) || null,
      phone: asString(phone) || null,
      avatarInitials: initials || 'U',
    })

    return res.status(201).json({
      success: true,
      message: `User '${cleanName}' (${targetRole}) created successfully.`,
      data: serializeAdminUser(newUser),
    })
  } catch (error) {
    console.error('Error in createUser controller:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to provision new user account.',
    })
  }
}

/**
 * DELETE /api/admin/users/:id
 * Protected route (Super Admin) to delete a department head or user.
 * Preserves MySQL ON DELETE SET NULL semantics on items.postedBy.
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    const currentUserId = req.user.id || req.user.userId

    if (!/^[a-fA-F0-9]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid user ID format: '${id}'.`,
      })
    }

    const targetUser = await User.findById(id)

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    if (currentUserId === targetUser._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.',
      })
    }

    if (targetUser.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Department Heads can only remove student accounts.',
      })
    }

    if ((targetUser.department || '').toLowerCase() !== (req.user.department || '').toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You can only remove student accounts in your own department (${req.user.department}).`,
      })
    }

    await Item.updateMany({ postedBy: targetUser._id }, { $set: { postedBy: null } })
    await User.deleteOne({ _id: targetUser._id })

    return res.status(200).json({
      success: true,
      message: `User '${targetUser.name}' (${targetUser.username}) successfully removed.`,
      deletedId: targetUser._id.toString(),
    })
  } catch (error) {
    console.error('Error deleting user in deleteUser controller:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting user.',
    })
  }
}

/**
 * GET /api/admin/users
 * Protected route to view user accounts (excluding password hashes)
 */
export const getUsers = async (req, res) => {
  try {
    const filter = {
      role: 'student',
      department: new RegExp(`^${escapeRegex((req.user?.department || '').trim())}$`, 'i'),
    }

    const users = await User.find(filter).sort({ createdAt: 1 })

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users.map(serializeAdminUser),
    })
  } catch (error) {
    console.error('Error in getUsers controller:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve users list.',
    })
  }
}

/**
 * GET /api/admin/departments
 * Retrieve list of campus departments
 */
export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 })
    return res.status(200).json({
      success: true,
      data: departments.map((d) => d.name),
    })
  } catch (error) {
    console.error('Error fetching departments:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve departments.',
    })
  }
}
