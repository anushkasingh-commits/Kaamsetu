// Read-only check. It changes nothing in the database.
// It lists candidate accounts that share a phone number, and accounts with no phone number.
// Run it from the server folder with:  node scripts/check-phones.js

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const User = require('../models/User')
const { normalizePhone } = require('../utils/phone')

async function main() {
  await mongoose.connect(process.env.MONGO_URI)

  const candidates = await User.find({ role: 'candidate' }).select('name email phone createdAt').lean()

  const byPhone = {}
  const withoutPhone = []

  candidates.forEach((c) => {
    const phone = normalizePhone(c.phone)
    if (!phone) {
      withoutPhone.push(c)
    } else {
      byPhone[phone] = byPhone[phone] || []
      byPhone[phone].push(c)
    }
  })

  const shared = Object.entries(byPhone).filter(([, list]) => list.length > 1)

  console.log('Candidate accounts checked:', candidates.length)
  console.log('')
  console.log('Accounts with no phone number:', withoutPhone.length)
  withoutPhone.forEach((c) => console.log('  - ' + c.name + ' | ' + c.email))
  console.log('')
  console.log('Phone numbers used by more than one account:', shared.length)
  shared.forEach(([phone, list]) => {
    console.log('  Phone ' + phone + ':')
    list.forEach((c) => {
      console.log('    - ' + c.name + ' | ' + c.email + ' | created ' + c.createdAt.toISOString().slice(0, 10))
    })
  })

  await mongoose.disconnect()
}

main().catch((err) => {
  console.log('Check failed:', err.message)
  process.exit(1)
})
