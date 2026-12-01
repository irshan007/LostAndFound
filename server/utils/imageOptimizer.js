import crypto from 'node:crypto'
import sharp from 'sharp'

const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp'])
const MAX_INPUT_DIMENSION = 8000
const MAX_OUTPUT_DIMENSION = 1200
const TARGET_MAX_BYTES = 200 * 1024 // 200 KB target ceiling

/**
 * Validates actual image content using Sharp, enforces dimension limits,
 * resizes to <= 1200px, converts to WebP targeting ~100-200 KB,
 * and returns { buffer, sha256, contentType, size, width, height }.
 */
export const optimizeUploadedImage = async (rawBuffer) => {
  let metadata
  try {
    metadata = await sharp(rawBuffer, { limitInputPixels: 50_000_000 }).metadata()
  } catch {
    const err = new Error('Uploaded file is not a valid image.')
    err.status = 400
    throw err
  }

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    const err = new Error('Invalid image content. Only JPEG, PNG, and WebP images are supported.')
    err.status = 400
    throw err
  }

  if (
    !metadata.width ||
    !metadata.height ||
    metadata.width > MAX_INPUT_DIMENSION ||
    metadata.height > MAX_INPUT_DIMENSION
  ) {
    const err = new Error(`Image dimensions must not exceed ${MAX_INPUT_DIMENSION}x${MAX_INPUT_DIMENSION}px.`)
    err.status = 400
    throw err
  }

  const qualitySteps = [80, 65, 50]
  let outputBuffer = null
  let outputInfo = null

  for (const quality of qualitySteps) {
    const { data, info } = await sharp(rawBuffer, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({
        width: MAX_OUTPUT_DIMENSION,
        height: MAX_OUTPUT_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true })

    outputBuffer = data
    outputInfo = info

    if (data.length <= TARGET_MAX_BYTES) {
      break
    }
  }

  const sha256 = crypto.createHash('sha256').update(outputBuffer).digest('hex')

  return {
    buffer: outputBuffer,
    sha256,
    contentType: 'image/webp',
    size: outputBuffer.length,
    width: outputInfo.width,
    height: outputInfo.height,
  }
}

export default optimizeUploadedImage
