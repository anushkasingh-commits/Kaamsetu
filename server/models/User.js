// An account: either an employer (posts jobs) or a candidate (applies for jobs).

const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Accounts made before roles existed are employers, so that is the default
    role: { type: String, enum: ['employer', 'candidate'], default: 'employer' },
    phone: { type: String, default: '' },
  },
  { timestamps: true }
)

// One candidate account per phone number. Employer accounts have no phone number, so they are not affected.
userSchema.index(
  { phone: 1 },
  { unique: true, partialFilterExpression: { role: 'candidate', phone: { $gt: '' } } }
)

module.exports = mongoose.model('User', userSchema)
