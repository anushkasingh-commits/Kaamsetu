// A very small rate limiter. It stops one person from sending too many
// applications (each one uses AI tokens). Keeps counts in memory.

const hits = {}

module.exports = function (maxRequests, windowMinutes) {
  return function (req, res, next) {
    const key = req.ip
    const now = Date.now()
    const windowMs = windowMinutes * 60 * 1000

    hits[key] = (hits[key] || []).filter((time) => now - time < windowMs)

    if (hits[key].length >= maxRequests) {
      return res.status(429).json({ message: 'Too many attempts. Please try again later.' })
    }

    hits[key].push(now)
    next()
  }
}
