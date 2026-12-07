import mongoose from 'mongoose'
import Item from '../models/Item.js'
import ItemImage from '../models/ItemImage.js'
import { optimizeUploadedImage } from '../utils/imageOptimizer.js'

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const asString = (val) => (typeof val === 'string' ? val.trim() : '')
const isSafeHttpUrl = (val) => {
  if (!val) return true
  try {
    const parsed = new URL(val)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const buildImageUrl = (item, req) => {
  if (item.imageId) {
    const baseUrl = req ? `${req.protocol}://${req.get('host')}` : ''
    return `${baseUrl}/api/images/${item.imageId.toString()}`
  }
  return item.imageUrl || null
}

const serializeItem = (item, req = null) => {
  const poster =
    item.postedBy && typeof item.postedBy === 'object' && item.postedBy._id
      ? item.postedBy
      : null

  return {
    id: item._id.toString(),
    title: item.title,
    description: item.description || '',
    location: item.location,
    department: item.department,
    date: item.date ? new Date(item.date).toISOString().split('T')[0] : null,
    status: item.status,
    category: item.category,
    imageUrl: buildImageUrl(item, req),
    imageId: item.imageId ? item.imageId.toString() : null,
    postedBy: poster
      ? poster._id.toString()
      : item.postedBy
        ? item.postedBy.toString()
        : null,
    posterName: poster?.name || null,
    posterEmail: poster?.email || null,
    posterPhone: poster?.phone || null,
    posterStaffId: poster?.staffId || null,
    posterAvatar: poster?.avatarInitials || null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

const isStrictObjectId = (id) =>
  typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id)

const resolveItemById = async (id, { populatePoster = false } = {}) => {
  if (!isStrictObjectId(id)) {
    return { invalidId: true, item: null }
  }

  let query = Item.findById(id)
  if (populatePoster) {
    query = query.populate('postedBy', 'name email phone staffId avatarInitials')
  }
  const item = await query
  return { invalidId: false, item }
}

/**
 * GET /api/items
 * Public/Student route to fetch all items with optional filtering
 */
export const getAllItems = async (req, res) => {
  try {
    const { department, status, search, category, page, limit } = req.query
    const filter = {}

    const deptFilter = asString(department)
    if (deptFilter && deptFilter !== 'All Departments') {
      const regex = new RegExp(escapeRegex(deptFilter), 'i')
      filter.$or = [{ department: regex }, { location: regex }]
    }

    const statusFilter = asString(status).toLowerCase()
    if (statusFilter && statusFilter !== 'all' && ['active', 'claimed'].includes(statusFilter)) {
      filter.status = statusFilter
    }

    const categoryFilter = asString(category)
    if (categoryFilter && categoryFilter !== 'All') {
      filter.category = new RegExp(`^${escapeRegex(categoryFilter)}$`, 'i')
    }

    const searchTerm = asString(search)
    if (searchTerm) {
      const termRegex = new RegExp(escapeRegex(searchTerm), 'i')
      const searchConds = [
        { title: termRegex },
        { description: termRegex },
        { location: termRegex },
        { department: termRegex },
      ]
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchConds }]
        delete filter.$or
      } else {
        filter.$or = searchConds
      }
    }

    let query = Item.find(filter)
      .populate('postedBy', 'name email phone staffId avatarInitials')
      .sort({ date: -1, createdAt: -1 })

    const parsedLimit = Math.min(parseInt(limit, 10) || 0, 100)
    const parsedPage = parseInt(page, 10)
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      const skip = !Number.isNaN(parsedPage) && parsedPage > 0 ? (parsedPage - 1) * parsedLimit : 0
      query = query.skip(skip).limit(parsedLimit)
    }

    const items = await query

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items.map((item) => serializeItem(item, req)),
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
 * Retrieve single item by ObjectId or legacyId
 */
export const getItemById = async (req, res) => {
  try {
    const { id } = req.params
    const { invalidId, item } = await resolveItemById(id, { populatePoster: true })

    if (invalidId) {
      return res.status(400).json({
        success: false,
        message: `Invalid item ID format: '${id}'.`,
      })
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    return res.status(200).json({
      success: true,
      data: serializeItem(item, req),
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
    const { title, description, location, date, category, imageUrl, image_url } = req.body || {}
    const cleanTitle = asString(title)
    const cleanLocation = asString(location)
    const cleanDescription = asString(description)
    const cleanCategory = asString(category) || 'General'

    if (!cleanTitle) {
      return res.status(400).json({
        success: false,
        message: 'Item title is required.',
      })
    }

    if (!cleanLocation) {
      return res.status(400).json({
        success: false,
        message: 'Item found location is required.',
      })
    }

    const postedByObjectId = isStrictObjectId(req.user?.id) ? req.user.id : null

    let resolvedImageUrl = asString(imageUrl) || asString(image_url) || null
    if (resolvedImageUrl && !isSafeHttpUrl(resolvedImageUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Image URL must be a valid HTTP or HTTPS URL.',
      })
    }
    let resolvedImageId = null
    let newlyCreatedImageId = null

    if (req.file) {
      const optimized = await optimizeUploadedImage(req.file.buffer)

      // Deduplicate identical compressed images by SHA-256 hash
      let imageDoc = await ItemImage.findOne({ sha256: optimized.sha256 }).select('_id')
      if (!imageDoc) {
        try {
          imageDoc = await ItemImage.create({
            sha256: optimized.sha256,
            data: optimized.buffer,
            contentType: optimized.contentType,
            size: optimized.size,
            width: optimized.width,
            height: optimized.height,
          })
          newlyCreatedImageId = imageDoc._id
        } catch (dupErr) {
          // Handle race condition if two identical uploads occur concurrently
          if (dupErr.code === 11000) {
            imageDoc = await ItemImage.findOne({ sha256: optimized.sha256 }).select('_id')
          } else {
            throw dupErr
          }
        }
      }

      resolvedImageId = imageDoc._id
      resolvedImageUrl = null
    }

    let newItem
    try {
      newItem = await Item.create({
        title: cleanTitle,
        description: cleanDescription,
        location: cleanLocation,
        department: (req.user?.department || 'General').trim(),
        date: date ? new Date(date) : new Date(),
        status: 'active',
        category: cleanCategory,
        imageUrl: resolvedImageUrl,
        imageId: resolvedImageId,
        postedBy: postedByObjectId,
      })
    } catch (createErr) {
      // Prevent orphaned image if item creation fails
      if (newlyCreatedImageId) {
        await ItemImage.deleteOne({ _id: newlyCreatedImageId }).catch(() => {})
      }
      throw createErr
    }

    await newItem.populate('postedBy', 'name email phone staffId avatarInitials')

    return res.status(201).json({
      success: true,
      message: 'Item listing created successfully.',
      data: serializeItem(newItem, req),
    })
  } catch (error) {
    console.error('Error in createItem:', error)
    return res.status(error.status || 500).json({
      success: false,
      message: error.message || 'Failed to create item listing.',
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
    const { invalidId, item } = await resolveItemById(id)

    if (invalidId) {
      return res.status(400).json({
        success: false,
        message: `Invalid item ID format: '${id}'.`,
      })
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    if (
      req.user?.role === 'dept_head' &&
      (item.department || '').toLowerCase() !== (req.user.department || '').toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You can only update items in your own department (${req.user.department}).`,
      })
    }

    const rawStatus = asString(status).toLowerCase()
    let newStatus = rawStatus
    if (!newStatus || !['active', 'claimed'].includes(newStatus)) {
      newStatus = item.status === 'active' ? 'claimed' : 'active'
    }

    item.status = newStatus
    await item.save()

    return res.status(200).json({
      success: true,
      message: `Item status updated to '${newStatus}'.`,
      data: serializeItem(item, req),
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
    const { invalidId, item } = await resolveItemById(id)

    if (invalidId) {
      return res.status(400).json({
        success: false,
        message: `Invalid item ID format: '${id}'.`,
      })
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Item with ID '${id}' not found.`,
      })
    }

    if (
      req.user?.role === 'dept_head' &&
      (item.department || '').toLowerCase() !== (req.user.department || '').toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You can only delete items in your own department (${req.user.department}).`,
      })
    }

    const deletedId = item._id.toString()
    const orphanedImageId = item.imageId

    await Item.deleteOne({ _id: item._id })

    if (orphanedImageId) {
      const remainingRefs = await Item.countDocuments({ imageId: orphanedImageId })
      if (remainingRefs === 0) {
        await ItemImage.deleteOne({ _id: orphanedImageId })
      }
    }

    return res.status(200).json({
      success: true,
      message: `Item '${item.title}' (${deletedId}) removed successfully.`,
      deletedId,
    })
  } catch (error) {
    console.error('Error in deleteItem:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to delete item listing.',
    })
  }
}
