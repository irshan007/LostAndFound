import { Router } from 'express'
import mongoose from 'mongoose'
import ItemImage from '../models/ItemImage.js'

const router = Router()

/**
 * GET /api/images/:id
 * Streams the compressed WebP image binary from MongoDB.
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!/^[a-fA-F0-9]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image ID format.',
      })
    }

    const imageDoc = await ItemImage.findById(id).select('data contentType size')
    if (!imageDoc) {
      return res.status(404).json({
        success: false,
        message: 'Image not found.',
      })
    }

    const payload = imageDoc.data
    const byteLength = Buffer.isBuffer(payload) ? payload.length : imageDoc.size

    res.set({
      'Content-Type': imageDoc.contentType || 'image/webp',
      'Content-Length': byteLength,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    })

    return res.status(200).send(payload)
  } catch (error) {
    console.error('Error retrieving image:', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve image.',
    })
  }
})

export default router
