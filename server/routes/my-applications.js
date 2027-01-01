// The signed-in candidate's own applications and their decisions.
// Scores and interview flags are never sent to the candidate.
// This router is mounted with auth and requireCandidate in index.js.

const express = require('express')
const Application = require('../models/Application')

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.userId })
      .sort({ createdAt: -1 })
      .populate('job', 'title city status')

    const list = applications
      .filter((a) => a.job)
      .map((a) => ({
        _id: a._id,
        jobTitle: a.job.title,
        city: a.job.city,
        appliedOn: a.createdAt,
        decision: a.decision,
        knockedOut: a.knockedOut,
        jobClosed: a.job.status === 'closed',
      }))

    res.json(list)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
