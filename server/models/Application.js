// One candidate's application to one job: their answers and the AI evaluation.

const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    // The candidate's account. Set when a logged-in candidate applies.
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    candidateName: { type: String, required: true },
    phone: { type: String, default: '' },
    consent: { type: Boolean, required: true },
    knockout: [
      {
        question: String,
        answer: Boolean,
      },
    ],
    knockedOut: { type: Boolean, default: false },
    answers: [
      {
        question: String,
        skill: String,
        answer: String,
        timedOut: { type: Boolean, default: false },
      },
    ],
    // done = scored, failed = AI was busy (employer can re-run), skipped = failed a basic requirement
    evalStatus: { type: String, enum: ['done', 'failed', 'skipped'], default: 'failed' },
    evaluation: {
      scores: [
        {
          skill: String,
          score: Number,
          reason: String,
          evidence: String,
        },
      ],
      overall: { type: Number, default: 0 },
      summary: String,
      strengths: [String],
      risks: [String],
      promptVersion: String,
    },
    decision: { type: String, enum: ['pending', 'shortlisted', 'rejected'], default: 'pending' },
    // Counts recorded in the candidate's browser during the interview.
    // These are signals for the employer, not proof of cheating.
    integrity: {
      pastes: { type: Number, default: 0 },
      leftPage: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
)

// A candidate account can apply to each job only once
applicationSchema.index(
  { job: 1, candidate: 1 },
  { unique: true, partialFilterExpression: { candidate: { $exists: true } } }
)

module.exports = mongoose.model('Application', applicationSchema)
