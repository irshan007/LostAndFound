import bcrypt from 'bcryptjs'
import { query } from '../config/db.js'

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

    if (!password || password.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 3 characters long.',
      })
    }

    const cleanUsername = username.trim().toLowerCase()
    const targetDept = (department || req.user.department || 'General').trim()

    // Determine and enforce allowed role creation based on caller's role
    let targetRole = (role || '').trim().toLowerCase()
    if (targetRole === 'depthead') targetRole = 'dept_head'
    if (targetRole === 'superadmin') targetRole = 'super_admin'

    if (req.user.role === 'dept_head') {
      // Dept heads can only create students in their department
      if (targetRole && targetRole !== 'student') {
        return res.status(403).json({
          success: false,
          message: 'Department Heads can only create student accounts.',
        })
      }
      targetRole = 'student'
    } else if (req.user.role === 'super_admin') {
      // Super admin defaults to creating dept_head unless specified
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

    // Check for username/email duplication
    const duplicateCheck = await query(
      'SELECT id, username, email FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1',
      [cleanUsername, cleanEmail]
    )

    if (duplicateCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'A user account with this username or email already exists.',
      })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Generate unique ID and initials
    const newId = `USR-${Date.now().toString().slice(-4)}`
    const initials = name
      .trim()
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const insertSql = `
      INSERT INTO users (id, username, name, email, password, role, department, staff_id, phone, avatar_initials)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    await query(insertSql, [
      newId,
      cleanUsername,
      name.trim(),
      cleanEmail,
      hashedPassword,
      targetRole,
      targetDept,
      staffId || `STF-${Math.floor(1000 + Math.random() * 9000)}`,
      phone || null,
      initials,
    ])

    const fetchSql = `
      SELECT
        id,
        username,
        name,
        email,
        role,
        department,
        staff_id AS staffId,
        phone,
        avatar_initials AS avatarInitials,
        created_at AS createdAt
      FROM users
      WHERE id = ?
      LIMIT 1
    `

    const result = await query(fetchSql, [newId])

    return res.status(201).json({
      success: true,
      message: `User '${name.trim()}' (${targetRole}) created successfully.`,
      data: result.rows[0],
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
 * Protected route (Super Admin) to delete a department head or user
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    const currentUserId = req.user.id || req.user.userId

    // Prevent super admin from accidentally deleting their own account
    if (currentUserId === id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own Super Admin account.',
      })
    }

    // Check if user exists
    const userCheck = await query('SELECT id, username, name, role FROM users WHERE id = ? LIMIT 1', [id])
    if (userCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    const targetUser = userCheck.rows[0]

    // Perform deletion
    await query('DELETE FROM users WHERE id = ?', [id])

    return res.status(200).json({
      success: true,
      message: `User '${targetUser.name}' (${targetUser.username}) successfully removed.`,
      deletedId: id,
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

    const conditions = []
    const values = []

    if (role) {
      let normRole = role.toLowerCase()
      if (normRole === 'depthead') normRole = 'dept_head'
      if (normRole === 'superadmin') normRole = 'super_admin'
      conditions.push('role = ?')
      values.push(normRole)
    }

    if (department && department !== 'All Departments') {
      conditions.push('LOWER(department) = ?')
      values.push(department.trim().toLowerCase())
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const sql = `
      SELECT
        id,
        username,
        name,
        email,
        role,
        department,
        staff_id AS staffId,
        phone,
        avatar_initials AS avatarInitials,
        created_at AS createdAt
      FROM users
      ${whereClause}
      ORDER BY created_at ASC
    `

    const result = await query(sql, values)

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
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
    const result = await query('SELECT id, name FROM departments ORDER BY name ASC')
    return res.status(200).json({
      success: true,
      data: result.rows.map((r) => r.name),
    })
  } catch (error) {
    console.error('Error fetching departments:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve departments.',
    })
  }
}
