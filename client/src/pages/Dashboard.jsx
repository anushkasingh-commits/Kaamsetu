import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Dashboard() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('')
  const [pay, setPay] = useState('')
  const [requirements, setRequirements] = useState('')
  const [language, setLanguage] = useState('Hinglish')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadJobs() {
    try {
      const data = await api('/jobs')
      setJobs(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    // Only logged-in employers can see this page
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }
    loadJobs()
  }, [])

  async function createJob(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const job = await api('/jobs', 'POST', { title, city, pay, requirements, language })
      navigate('/jobs/' + job._id)
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  async function deleteJob(id) {
    if (!window.confirm('Delete this job and all its candidates?')) {
      return
    }
    try {
      await api('/jobs/' + id, 'DELETE')
      loadJobs()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className='card'>
        <h2>Create a new job</h2>
        <form onSubmit={createJob}>
          <label>Job title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='Example: Store Executive' />

          <label>City</label>
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder='Example: Delhi' />

          <label>Pay (optional)</label>
          <input value={pay} onChange={(e) => setPay(e.target.value)} placeholder='Example: 15000-20000 per month' />

          <label>What are you looking for?</label>
          <textarea
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder='Example: Polite with customers, honest, can work shifts, basic Hindi and English'
          />

          <label>Language of the interview</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option>Hinglish</option>
            <option>Hindi</option>
            <option>English</option>
          </select>

          {error && <div className='error'>{error}</div>}

          <button className='btn' type='submit' disabled={loading}>
            {loading ? 'Creating...' : 'Create job'}
          </button>
        </form>
      </div>

      <h2>Your jobs</h2>
      {jobs.length === 0 && <p className='muted'>No jobs yet. Create your first job above.</p>}

      {jobs.map((job) => (
        <div className='card' key={job._id}>
          <div className='row'>
            <div>
              <h3 style={{ marginBottom: 4 }}>
                {job.title}
                {job.status === 'closed' && <span className='badge badge-low' style={{ marginLeft: 10 }}>Closed</span>}
              </h3>
              <span className='muted'>
                {job.city} {job.pay ? ' | ' + job.pay : ''} | {job.questions.length} questions
              </span>
            </div>
            <div>
              <Link to={'/jobs/' + job._id} className='btn'>Open</Link>
              <button className='btn btn-red' onClick={() => deleteJob(job._id)}>Delete</button>
            </div>
          </div>

          <div className='job-summary'>
            <span><strong>{job.summary.candidates}</strong> candidates</span>
            <span><strong>{job.summary.shortlisted}</strong> shortlisted</span>
            <span className={job.summary.flagged > 0 ? 'summary-flag' : ''}>
              <strong>{job.summary.flagged}</strong> with interview flags
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
