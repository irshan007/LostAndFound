import multer from 'multer'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max upload
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, and WebP image files are allowed.')
      err.status = 400
      return cb(err)
    }
    cb(null, true)
  },
})

/**
 * Multer middleware for optional single image upload on field `image`.
 * Passes JSON requests through untouched.
 */
export const uploadItemImage = (req, res, next) => {
  const contentType = req.headers['content-type'] || ''
  if (!contentType.includes('multipart/form-data')) {
    return next()
  }

  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'Image file must be 5 MB or smaller.',
        })
      }
      return res.status(err.status || 400).json({
        success: false,
        message: err.message || 'Invalid image upload.',
      })
    }
    next()
  })
}

export default uploadItemImage
