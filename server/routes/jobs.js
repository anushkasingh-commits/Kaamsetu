// Job routes for a logged-in employer.

const express = require('express')
const mongoose = require('mongoose')
const Job = require('../models/Job')
const Application = require('../models/Application')
const auth = require('../middleware/auth')
const { generateQuestions } = require('../utils/aiTasks')

const router = express.Router()

const LANGUAGES = ['Hinglish', 'Hindi', 'English']
const STATUSES = ['open', 'closed']

// Finds a job only if it belongs to the logged-in employer
async function findMyJob(req) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return null
  }
  return Job.findOne({ _id: req.params.id, employer: req.userId })
}

// Turns an AI error into a friendly message for the screen
function aiErrorResponse(res, err) {
  if (err.code === 'RATE_LIMIT') {
    return res.status(503).json({ message: 'The AI is busy right now. Please wait a minute and try again.' })
  }
  if (err.code === 'NO_KEY') {
    return res.status(503).json({ message: err.message })
  }
  return res.status(502).json({ message: 'The AI could not answer: ' + err.message })
}

// Create a job
router.post('/', auth, async (req, res) => {
  try {
    const { title, city, pay, requirements, language } = req.body

    if (!title || !city) {
      return res.status(400).json({ message: 'Title and city are required' })
    }

    const job = await Job.create({
      employer: req.userId,
      title,
      city,
      pay,
      requirements,
      language,
    })

    res.status(201).json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// List my jobs, with a short summary for each one:
// how many candidates applied, how many are shortlisted, and how many have interview flags
router.get('/', auth, async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.userId }).sort({ createdAt: -1 }).lean()

    const applications = await Application.find({ job: { $in: jobs.map((j) => j._id) } })
      .select('job decision integrity')
      .lean()

    const summaryByJob = {}
    applications.forEach((a) => {
      const key = String(a.job)
      if (!summaryByJob[key]) {
        summaryByJob[key] = { candidates: 0, shortlisted: 0, flagged: 0 }
      }
      const summary = summaryByJob[key]
      summary.candidates += 1
      if (a.decision === 'shortlisted') summary.shortlisted += 1
      if (a.integrity && (a.integrity.leftPage > 0 || a.integrity.pastes > 0)) summary.flagged += 1
    })

    res.json(
      jobs.map((j) => ({
        ...j,
        summary: summaryByJob[String(j._id)] || { candidates: 0, shortlisted: 0, flagged: 0 },
      }))
    )
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Get one of my jobs
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    res.json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Edit a job's details, or open/close it. Only the fields sent are changed.
router.patch('/:id', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const { title, city, pay, requirements, language, status } = req.body

    if (title !== undefined) {
      const cleanTitle = String(title).trim().slice(0, 100)
      if (!cleanTitle) {
        return res.status(400).json({ message: 'Job title cannot be empty' })
      }
      job.title = cleanTitle
    }

    if (city !== undefined) {
      const cleanCity = String(city).trim().slice(0, 60)
      if (!cleanCity) {
        return res.status(400).json({ message: 'City cannot be empty' })
      }
      job.city = cleanCity
    }

    if (pay !== undefined) {
      job.pay = String(pay).trim().slice(0, 60)
    }

    if (requirements !== undefined) {
      job.requirements = String(requirements).trim().slice(0, 500)
    }

    if (language !== undefined) {
      if (!LANGUAGES.includes(language)) {
        return res.status(400).json({ message: 'Language must be Hinglish, Hindi or English' })
      }
      job.language = language
    }

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Status must be open or closed' })
      }
      job.status = status
    }

    await job.save()
    res.json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Let the AI write the interview questions
router.post('/:id/generate-questions', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    job.questions = await generateQuestions(job)
    await job.save()

    res.json(job)
  } catch (err) {
    aiErrorResponse(res, err)
  }
})

// Save questions after the employer edits them
router.put('/:id/questions', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const questions = Array.isArray(req.body.questions) ? req.body.questions : []
    const cleaned = questions
      .map((q) => ({ text: String(q.text || '').trim().slice(0, 300), skill: String(q.skill || 'General').trim().slice(0, 40) }))
      .filter((q) => q.text.length > 0)

    if (cleaned.length === 0) {
      return res.status(400).json({ message: 'Add at least one question' })
    }

    job.questions = cleaned
    await job.save()

    res.json(job)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// List the candidates for one job, best score first
router.get('/:id/applications', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const applications = await Application.find({ job: job._id })

    // Scored candidates first (highest score on top), then unscored, then those who did not meet a basic requirement
    function rank(a) {
      if (a.knockedOut) return -2
      if (a.evalStatus !== 'done') return -1
      return a.evaluation.overall
    }
    applications.sort((a, b) => rank(b) - rank(a))

    res.json(applications)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Delete a job and all its applications
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await findMyJob(req)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    await Application.deleteMany({ job: job._id })
    await job.deleteOne()

    res.json({ message: 'Job deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
