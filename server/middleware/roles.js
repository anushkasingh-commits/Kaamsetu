// Checks the account type. Use it after middleware/auth.js.

function requireEmployer(req, res, next) {
  if (req.userRole !== 'employer') {
    return res.status(403).json({ message: 'This page is for employer accounts only' })
  }
  next()
}

function requireCandidate(req, res, next) {
  if (req.userRole !== 'candidate') {
    return res.status(403).json({ message: 'This page is for candidate accounts only' })
  }
  next()
}

module.exports = { requireEmployer, requireCandidate }
