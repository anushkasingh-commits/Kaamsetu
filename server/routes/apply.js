// Public routes for candidates. Candidates do not need an account:
// they open the job link, give consent, answer the questions and submit.

const express = require('express')
const mongoose = require('mongoose')
const Job = require('../models/Job')
const Application = require('../models/Application')
const limiter = require('../middleware/limiter')
const evaluateApplication = require('../utils/evaluate')

const router = express.Router()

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

// Public list of open jobs for the /jobs page.
// Only safe job details are returned: no employer id, no questions, no candidates.
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'open', 'questions.0': { $exists: true } })
      .sort({ createdAt: -1 })
      .select('title city pay language createdAt')
    res.json(jobs)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// What the candidate sees before applying
router.get('/:jobId', async (req, res) => {
  try {
    const job = await findOpenJob(req.params.jobId)

    if (!job) {
      return res.status(404).json({ message: 'This job is not accepting applications right now' })
    }

    res.json({
      title: job.title,
      city: job.city,
      pay: job.pay,
      language: job.language,
      knockoutQuestions: knockoutQuestions(job),
      questions: job.questions.map((q) => ({ text: q.text })),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// The candidate submits the application (max 10 per 10 minutes from one device)
router.post('/:jobId', limiter(10, 10), async (req, res) => {
  try {
    const job = await findOpenJob(req.params.jobId)

    if (!job) {
      return res.status(404).json({ message: 'This job is not accepting applications right now' })
    }

    const { candidateName, phone, consent, knockout, answers, timedOut, integrity } = req.body

    if (consent !== true) {
      return res.status(400).json({ message: 'Please accept the consent to continue' })
    }

    const name = String(candidateName || '').trim()
    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: 'Please enter your name' })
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

    const application = await Application.create({
      job: job._id,
      candidateName: name,
      phone: String(phone || '').trim().slice(0, 20),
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
