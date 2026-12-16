// Defines a job post. Each job belongs to one employer.
// The questions array will be filled by the AI later.

const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    city: { type: String, required: true },
    pay: { type: String, default: '' },
    requirements: { type: String, default: '' },
    language: { type: String, default: 'Hinglish' },
    questions: [
      {
        text: String,
        skill: String,
      },
    ],
    status: { type: String, default: 'open' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Job', jobSchema)
