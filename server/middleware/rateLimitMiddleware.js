/**
 * Lightweight in-memory rate limiter (no external dependencies).
 * Suitable for a single-process college deployment.
 */

const hits = new Map()

const pruneExpired = (now) => {
  for (const [key, entry] of hits.entries()) {
    if (entry.resetAt <= now) hits.delete(key)
  }
}

/**
 * @param {{ windowMs?: number, max?: number, keyGenerator?: Function }} options
 */
export const rateLimit = ({
  windowMs = 15 * 60 * 1000,
  max = 30,
  keyGenerator = (req) => req.ip || req.socket?.remoteAddress || 'unknown',
} = {}) => {
  return (req, res, next) => {
    const now = Date.now()
    if (hits.size > 5000) pruneExpired(now)

    const key = keyGenerator(req)
    let entry = hits.get(key)

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs }
      hits.set(key, entry)
    }

    entry.count += 1

    const remaining = Math.max(0, max - entry.count)
    res.setHeader('X-RateLimit-Limit', String(max))
    res.setHeader('X-RateLimit-Remaining', String(remaining))
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)))

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      })
    }

    next()
  }
}

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => {
    const id = (req.body?.identifier || req.body?.username || '').toString().toLowerCase().trim()
    const ip = req.ip || req.socket?.remoteAddress || 'unknown'
    return `login:${ip}:${id}`
  },
})

export default rateLimit
