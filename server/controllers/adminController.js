import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Item from '../models/Item.js'
import Department from '../models/Department.js'

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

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
    const { name, username, password, role, department, staffId, phone, email } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.',
      })
    }

    if (!username || !username.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Username is required.',
      })
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      })
    }

    const cleanUsername = username.trim().toLowerCase()
    const targetDept = (department || req.user.department || 'General').trim()

    let targetRole = (role || '').trim().toLowerCase()
    if (targetRole === 'depthead') targetRole = 'dept_head'
    if (targetRole === 'superadmin') targetRole = 'super_admin'

    if (req.user.role === 'dept_head') {
      if (targetRole && targetRole !== 'student') {
        return res.status(403).json({
          success: false,
          message: 'Department Heads can only create student accounts.',
        })
      }
      targetRole = 'student'
    } else if (req.user.role === 'super_admin') {
      if (!targetRole) {
        targetRole = 'dept_head'
      }
      if (!['super_admin', 'dept_head', 'student'].includes(targetRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role specified. Must be 'super_admin', 'dept_head', or 'student'.",
        })
      }
    }

    const cleanEmail = (email || `${cleanUsername}@campus.edu`).trim().toLowerCase()

    const duplicate = await User.findOne({
      $or: [{ username: cleanUsername }, { email: cleanEmail }],
    }).select('_id')

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A user account with this username or email already exists.',
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const initials = name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const newUser = await User.create({
      username: cleanUsername,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: targetRole,
      department: targetDept,
      staffId: staffId || `STF-${Math.floor(1000 + Math.random() * 9000)}`,
      phone: phone || null,
      avatarInitials: initials || 'U',
    })

    return res.status(201).json({
      success: true,
      message: `User '${name.trim()}' (${targetRole}) created successfully.`,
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

    const isObjectId = mongoose.Types.ObjectId.isValid(id)
    const isLegacyId = /^USR-/i.test(id)

    if (!isObjectId && !isLegacyId) {
      return res.status(400).json({
        success: false,
        message: `Invalid user ID format: '${id}'.`,
      })
    }

    const targetUser = isObjectId
      ? await User.findById(id)
      : await User.findOne({ legacyId: id })

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    if (currentUserId === targetUser._id.toString() || currentUserId === id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own Super Admin account.',
      })
    }

    // Preserve MySQL FOREIGN KEY (posted_by) ON DELETE SET NULL behavior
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
    const { role, department } = req.query
    const filter = {}

    if (role) {
      let normRole = role.toLowerCase()
      if (normRole === 'depthead') normRole = 'dept_head'
      if (normRole === 'superadmin') normRole = 'super_admin'
      filter.role = normRole
    }

    if (req.user?.role === 'dept_head') {
      filter.department = new RegExp(`^${escapeRegex((req.user.department || '').trim())}$`, 'i')
    } else if (department && department !== 'All Departments') {
      filter.department = new RegExp(`^${escapeRegex(department.trim())}$`, 'i')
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
