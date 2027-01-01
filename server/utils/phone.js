// Turns a phone number into 10 digits, so "98 1234 5678", "+91 9812345678" and "9812345678"
// all count as the same number.

function normalizePhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return digits.length > 10 ? digits.slice(-10) : digits
}

module.exports = { normalizePhone }
