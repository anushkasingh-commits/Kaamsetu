// Protects routes. It reads the token from the request header,
// checks it, and saves the employer's id in req.userId.

const jwt = require('jsonwebtoken')

module.exports = function (req, res, next) {
  const header = req.headers.authorization

  if (!header) {
    return res.status(401).json({ message: 'No token, please log in' })
  }

  const token = header.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    next()
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}
