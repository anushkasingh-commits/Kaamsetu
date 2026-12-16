// Employer actions on one application: shortlist/reject, delete, re-run AI scoring.

const express = require('express')
const mongoose = require('mongoose')
const Application = require('../models/Application')
const auth = require('../middleware/auth')
const evaluateApplication = require('../utils/evaluate')

const router = express.Router()

// Finds an application only if its job belongs to the logged-in employer
async function findMyApplication(req) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return null
  }
  const application = await Application.findById(req.params.id).populate('job')
  if (!application || !application.job || String(application.job.employer) !== String(req.userId)) {
    return null
  }
  return application
}

// Human decision: pending, shortlisted or rejected. The AI only recommends.
router.patch('/:id/decision', auth, async (req, res) => {
  try {
    const application = await findMyApplication(req)

    if (!application) {
      return res.status(404).json({ message: 'Application not found' })
    }

    const { decision } = req.body
    if (!['pending', 'shortlisted', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Invalid decision' })
    }

    application.decision = decision
    await application.save()

    res.json({ _id: application._id, decision: application.decision })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Run the AI scoring again (for example when it was busy the first time)
router.post('/:id/rescore', auth, async (req, res) => {
  try {
    const application = await findMyApplication(req)

    if (!application) {
      return res.status(404).json({ message: 'Application not found' })
    }

    if (application.knockedOut) {
      return res.status(400).json({ message: 'This candidate did not meet a basic requirement' })
    }

    const result = await evaluateApplication(application.job, application)

    if (!result.ok) {
      return res.status(503).json({ message: 'The AI is busy right now. Please wait a minute and try again.' })
    }

    application.job = application.job._id
    res.json(application)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Delete a candidate's data completely
router.delete('/:id', auth, async (req, res) => {
  try {
    const application = await findMyApplication(req)

    if (!application) {
      return res.status(404).json({ message: 'Application not found' })
    }

    await application.deleteOne()

    res.json({ message: 'Candidate data deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
