import mongoose from 'mongoose'
import Item from '../models/Item.js'
import ItemImage from '../models/ItemImage.js'
import User from '../models/User.js'
import { optimizeUploadedImage } from '../utils/imageOptimizer.js'

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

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
  const isObjectId = isStrictObjectId(id)
  const isLegacyId = /^ITEM-/i.test(id)

  if (!isObjectId && !isLegacyId) {
    return { invalidId: true, item: null }
  }

  let query = isObjectId ? Item.findById(id) : Item.findOne({ legacyId: id })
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

    if (department && department !== 'All Departments') {
      const regex = new RegExp(escapeRegex(department.trim()), 'i')
      filter.$or = [{ department: regex }, { location: regex }]
    }

    if (status && status !== 'all') {
      filter.status = status.trim().toLowerCase()
    }

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i')
    }

    if (search && search.trim()) {
      const termRegex = new RegExp(escapeRegex(search.trim()), 'i')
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

    const parsedLimit = parseInt(limit, 10)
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

    let postedByObjectId = null
    if (req.user?.id) {
      if (mongoose.Types.ObjectId.isValid(req.user.id)) {
        postedByObjectId = req.user.id
      } else {
        const poster = await User.findOne({ legacyId: req.user.id }).select('_id')
        postedByObjectId = poster?._id || null
      }
    }

    let resolvedImageUrl = (imageUrl || image_url || '').trim() || null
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
        title: title.trim(),
        description: (description || '').trim(),
        location: location.trim(),
        department:
          req.user?.role === 'dept_head'
            ? (req.user.department || 'General').trim()
            : (department || req.user.department || 'General').trim(),
        date: date ? new Date(date) : new Date(),
        status: 'active',
        category: (category || 'General').trim(),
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

    let newStatus = status
    if (!newStatus || !['active', 'claimed'].includes(newStatus.toLowerCase())) {
      newStatus = item.status === 'active' ? 'claimed' : 'active'
    } else {
      newStatus = newStatus.toLowerCase()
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
