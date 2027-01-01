// Register and login for employers and candidates.
// Passwords are hashed. Login returns a JWT token that records the account type.
// A candidate account needs a 10-digit phone number, and each phone number can be used once.

const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Application = require('../models/Application')
const auth = require('../middleware/auth')
const { requireCandidate } = require('../middleware/roles')
const { normalizePhone } = require('../utils/phone')

const router = express.Router()

const PHONE_TAKEN = 'This phone number already has a candidate account. Please log in instead.'

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    // Anything other than "candidate" creates an employer account
    const accountType = role === 'candidate' ? 'candidate' : 'employer'
    const cleanPhone = normalizePhone(phone)

    if (accountType === 'candidate') {
      if (cleanPhone.length !== 10) {
        return res.status(400).json({ message: 'Please enter a 10-digit phone number' })
      }
      const phoneInUse = await User.findOne({ role: 'candidate', phone: cleanPhone })
      if (phoneInUse) {
        return res.status(400).json({ message: PHONE_TAKEN })
      }
    }

    const hashed = await bcrypt.hash(password, 10)

    try {
      const user = await User.create({
        name: String(name).trim(),
        email,
        password: hashed,
        role: accountType,
        phone: accountType === 'candidate' ? cleanPhone : '',
      })
      res.status(201).json({ message: 'Registered successfully', userId: user._id, role: accountType })
    } catch (err) {
      // The database rule rejects a second candidate with the same phone number
      if (err.code === 11000 && err.keyPattern && err.keyPattern.phone) {
        return res.status(400).json({ message: PHONE_TAKEN })
      }
      throw err
    }
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    })

    res.json({ token, name: user.name, role: user.role })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// The signed-in account's own details
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('name email phone role createdAt')
    if (!user) {
      return res.status(404).json({ message: 'Account not found' })
    }
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// A candidate deletes their own account. The password is asked again to confirm.
// Their applications are deleted too.
router.post('/delete-account', auth, requireCandidate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'Account not found' })
    }

    const match = await bcrypt.compare(String(req.body.password || ''), user.password)
    if (!match) {
      return res.status(400).json({ message: 'The password is not correct' })
    }

    await Application.deleteMany({ candidate: user._id })
    await User.deleteOne({ _id: user._id })

    res.json({ message: 'Your account and applications have been deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
