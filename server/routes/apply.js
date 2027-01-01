// Candidate routes. Anyone can read a job's details. Applying needs a candidate account,
// so one account can apply to each job only once.

const express = require('express')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const Job = require('../models/Job')
const Application = require('../models/Application')
const User = require('../models/User')
const auth = require('../middleware/auth')
const { requireCandidate } = require('../middleware/roles')
const limiter = require('../middleware/limiter')
const evaluateApplication = require('../utils/evaluate')

const router = express.Router()

const ALREADY_APPLIED = 'You have already applied to this job. You can see its status under My account.'

// Basic requirements are checked by plain code, not by the AI
function knockoutQuestions(job) {
  return [
    'Are you 18 years old or older?',
    'Can you work in ' + job.city + '?',
    'Are you available for the working hours of this job?',
  ]
}

// Turns a count sent by the browser into a safe whole number (0 if missing or invalid)
function safeCount(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) {
    return 0
  }
  return Math.min(Math.floor(n), 1000)
}

async function findOpenJob(jobId) {
  if (!mongoose.isValidObjectId(jobId)) {
    return null
  }
  const job = await Job.findById(jobId)
  if (!job || job.status !== 'open' || job.questions.length === 0) {
    return null
  }
  return job
}

// Reads the login token if one is sent, but does not require it
function readOptionalUser(req) {
  const header = req.headers.authorization
  if (!header) {
    return null
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET)
    return { id: decoded.id, role: decoded.role || 'employer' }
  } catch (err) {
    return null
  }
}

// Public list of open jobs for the /jobs page.
// Only safe job details are returned: no employer id, no questions, no candidates.
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'open', 'questions.0': { $exists: true } })
      .sort({ createdAt: -1 })
      .select('title city pay language createdAt')
      .lean()

    // If a candidate is logged in, mark the jobs they have already applied to
    const viewer = readOptionalUser(req)
    let appliedIds = new Set()
    if (viewer && viewer.role === 'candidate') {
      const mine = await Application.find({ candidate: viewer.id, job: { $in: jobs.map((j) => j._id) } })
        .select('job')
        .lean()
      appliedIds = new Set(mine.map((a) => String(a.job)))
    }

    res.json(jobs.map((j) => ({ ...j, alreadyApplied: appliedIds.has(String(j._id)) })))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// What the candidate sees before applying. If a candidate is logged in, it also says
// whether they have already applied, so the form is not shown again.
router.get('/:jobId', async (req, res) => {
  try {
    const job = await findOpenJob(req.params.jobId)

    if (!job) {
      return res.status(404).json({ message: 'This job is not accepting applications right now' })
    }

    let alreadyApplied = false
    const viewer = readOptionalUser(req)
    if (viewer && viewer.role === 'candidate') {
      const existing = await Application.findOne({ job: job._id, candidate: viewer.id }).select('_id')
      alreadyApplied = Boolean(existing)
    }

    res.json({
      title: job.title,
      city: job.city,
      pay: job.pay,
      language: job.language,
      knockoutQuestions: knockoutQuestions(job),
      questions: job.questions.map((q) => ({ text: q.text })),
      alreadyApplied,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// A logged-in candidate submits the application (max 10 per 10 minutes from one device)
router.post('/:jobId', auth, requireCandidate, limiter(10, 10), async (req, res) => {
  try {
    const job = await findOpenJob(req.params.jobId)

    if (!job) {
      return res.status(404).json({ message: 'This job is not accepting applications right now' })
    }

    const account = await User.findById(req.userId).select('name phone')
    if (!account) {
      return res.status(404).json({ message: 'Account not found. Please log in again.' })
    }

    const alreadyApplied = await Application.findOne({ job: job._id, candidate: req.userId }).select('_id')
    if (alreadyApplied) {
      return res.status(400).json({ message: ALREADY_APPLIED })
    }

    const { consent, knockout, answers, timedOut, integrity, phone } = req.body

    if (consent !== true) {
      return res.status(400).json({ message: 'Please accept the consent to continue' })
    }

    const knockoutList = knockoutQuestions(job)
    if (!Array.isArray(knockout) || knockout.length !== knockoutList.length) {
      return res.status(400).json({ message: 'Please answer all the basic questions' })
    }

    if (!Array.isArray(answers) || answers.length !== job.questions.length) {
      return res.status(400).json({ message: 'Please answer all the questions' })
    }

    const knockoutData = knockoutList.map((q, i) => ({ question: q, answer: knockout[i] === true }))
    const knockedOut = knockoutData.some((k) => k.answer === false)

    try {
      await Application.create({
        job: job._id,
        candidate: req.userId,
        candidateName: account.name,
        phone: String(phone || account.phone || '').trim().slice(0, 20),
        consent: true,
        knockout: knockoutData,
        knockedOut: knockedOut,
        answers: job.questions.map((q, i) => ({
          question: q.text,
          skill: q.skill,
          answer: String(answers[i] || '').trim().slice(0, 1000),
          timedOut: Array.isArray(timedOut) && timedOut[i] === true,
        })),
        evalStatus: knockedOut ? 'skipped' : 'failed',
        integrity: {
          pastes: safeCount(integrity && integrity.pastes),
          leftPage: safeCount(integrity && integrity.leftPage),
        },
      })
    } catch (err) {
      // The database rule rejects a second application from the same account
      if (err.code === 11000) {
        return res.status(400).json({ message: ALREADY_APPLIED })
      }
      throw err
    }

    const application = await Application.findOne({ job: job._id, candidate: req.userId })

    // Candidates who fail a basic requirement are not sent to the AI (saves AI usage)
    if (!knockedOut) {
      await evaluateApplication(job, application)
    }

    // The candidate never sees their score
    res.status(201).json({ message: 'Thank you! Your application has been submitted.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
