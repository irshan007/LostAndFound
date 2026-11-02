import { query } from '../config/db.js'

/**
 * GET /api/items
 * Public/Student route to fetch all items with optional filtering
 */
export const getAllItems = async (req, res) => {
  try {
    const { department, status, search, category } = req.query

    const conditions = []
    const values = []

    if (department && department !== 'All Departments') {
      const deptSearch = `%${department.trim().toLowerCase()}%`
      conditions.push(`(LOWER(i.department) LIKE ? OR LOWER(i.location) LIKE ?)`)
      values.push(deptSearch, deptSearch)
    }

    if (status && status !== 'all') {
      conditions.push(`i.status = ?`)
      values.push(status.trim().toLowerCase())
    }

    if (category && category !== 'All') {
      conditions.push(`LOWER(i.category) = ?`)
      values.push(category.trim().toLowerCase())
    }

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`
      conditions.push(`(
        LOWER(i.title) LIKE ? OR
        LOWER(i.description) LIKE ? OR
        LOWER(i.location) LIKE ? OR
        LOWER(i.department) LIKE ?
      )`)
      values.push(term, term, term, term)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const sql = `
      SELECT
        i.id,
        i.title,
        i.description,
        i.location,
        i.department,
        DATE_FORMAT(i.date, '%Y-%m-%d') AS date,
        i.status,
        i.category,
        i.image_url AS imageUrl,
        i.posted_by AS postedBy,
        i.created_at AS createdAt,
        i.updated_at AS updatedAt,
        u.name AS posterName,
        u.email AS posterEmail,
        u.phone AS posterPhone,
        u.staff_id AS posterStaffId,
        u.avatar_initials AS posterAvatar
      FROM items i
      LEFT JOIN users u ON i.posted_by = u.id
      ${whereClause}
      ORDER BY i.date DESC, i.created_at DESC
    `

    const result = await query(sql, values)

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    })
  } catch (error) {
    console.error('Error fetching items in getAllItems:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve item listings.',
    })
  }
}

/**
 * GET /api/items/:id
 * Retrieve single item by ID
 */
export const getItemById = async (req, res) => {
  try {
    const { id } = req.params

    const sql = `
      SELECT
        i.id,
        i.title,
        i.description,
        i.location,
        i.department,
        DATE_FORMAT(i.date, '%Y-%m-%d') AS date,
        i.status,
        i.category,
        i.image_url AS imageUrl,
        i.posted_by AS postedBy,
        i.created_at AS createdAt,
        i.updated_at AS updatedAt,
        u.name AS posterName,
        u.email AS posterEmail,
        u.phone AS posterPhone,
        u.staff_id AS posterStaffId,
        u.avatar_initials AS posterAvatar
      FROM items i
      LEFT JOIN users u ON i.posted_by = u.id
      WHERE i.id = ?
      LIMIT 1
    `

    const result = await query(sql, [id])

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error in getItemById:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve item details.',
    })
  }
}

/**
 * POST /api/items
 * Protected route (Dept Heads & Super Admins) to create a new item listing
 */
export const createItem = async (req, res) => {
  try {
    const { title, description, location, department, date, category, imageUrl, image_url } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Item title is required.',
      })
    }

    if (!location || !location.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Item found location is required.',
      })
    }

    const itemId = `ITEM-${Date.now().toString().slice(-4)}`
    const itemDept = (department || req.user.department || 'General').trim()
    const itemDate = date || new Date().toISOString().split('T')[0]
    const itemCategory = (category || 'General').trim()
    const itemImage = (imageUrl || image_url || '').trim() || null
    const postedBy = req.user.id

    const insertSql = `
      INSERT INTO items (id, title, description, location, department, date, status, category, image_url, posted_by)
      VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
    `

    await query(insertSql, [
      itemId,
      title.trim(),
      (description || '').trim(),
      location.trim(),
      itemDept,
      itemDate,
      itemCategory,
      itemImage,
      postedBy,
    ])

    const fetchSql = `
      SELECT
        id,
        title,
        description,
        location,
        department,
        DATE_FORMAT(date, '%Y-%m-%d') AS date,
        status,
        category,
        image_url AS imageUrl,
        posted_by AS postedBy,
        created_at AS createdAt
      FROM items
      WHERE id = ?
      LIMIT 1
    `

    const result = await query(fetchSql, [itemId])

    return res.status(201).json({
      success: true,
      message: 'Item listing created successfully.',
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error in createItem:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to create item listing.',
    })
  }
}

/**
 * PUT /api/items/:id/status
 * Protected route to toggle item status between 'active' and 'claimed'
 */
export const updateItemStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    // Check item existence
    const checkResult = await query('SELECT id, status FROM items WHERE id = ? LIMIT 1', [id])
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    const currentItem = checkResult.rows[0]
    let newStatus = status

    // Toggle if no valid status provided
    if (!newStatus || !['active', 'claimed'].includes(newStatus.toLowerCase())) {
      newStatus = currentItem.status === 'active' ? 'claimed' : 'active'
    } else {
      newStatus = newStatus.toLowerCase()
    }

    await query(
      'UPDATE items SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newStatus, id]
    )

    const fetchSql = `
      SELECT
        id,
        title,
        description,
        location,
        department,
        DATE_FORMAT(date, '%Y-%m-%d') AS date,
        status,
        category,
        image_url AS imageUrl,
        posted_by AS postedBy,
        updated_at AS updatedAt
      FROM items
      WHERE id = ?
      LIMIT 1
    `

    const result = await query(fetchSql, [id])

    return res.status(200).json({
      success: true,
      message: `Item status updated to '${newStatus}'.`,
      data: result.rows[0],
    })
  } catch (error) {
    console.error('Error in updateItemStatus:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to update item status.',
    })
  }
}

/**
 * DELETE /api/items/:id
 * Protected route to remove an item listing
 */
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params

    const checkResult = await query('SELECT id, title FROM items WHERE id = ? LIMIT 1', [id])
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    const itemToDelete = checkResult.rows[0]
    await query('DELETE FROM items WHERE id = ?', [id])

    return res.status(200).json({
      success: true,
      message: `Item '${itemToDelete.title}' (${id}) removed successfully.`,
      deletedId: id,
    })
  } catch (error) {
    console.error('Error in deleteItem:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to delete item listing.',
    })
  }
}
