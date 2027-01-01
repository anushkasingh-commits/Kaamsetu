import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../api.js'

function scoreClass(score) {
  if (score >= 70) return 'badge badge-high'
  if (score >= 40) return 'badge badge-mid'
  return 'badge badge-low'
}

// Wraps one value in quotes for CSV and doubles any quotes inside it
function csvCell(value) {
  const text = String(value === undefined || value === null ? '' : value)
  return '"' + text.replace(/"/g, '""') + '"'
}

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [questions, setQuestions] = useState([])
  const [applications, setApplications] = useState([])
  const [openId, setOpenId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('score')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ title: '', city: '', pay: '', requirements: '', language: 'Hinglish' })

  const applyLink = window.location.origin + '/apply/' + id
  const shareText = job
    ? job.title + ' job in ' + job.city + (job.pay ? ' (' + job.pay + ')' : '') + '. Apply here: ' + applyLink
    : ''
  const whatsappLink = 'https://wa.me/?text=' + encodeURIComponent(shareText)

  // Counts for each filter button, from the list already loaded
  const counts = {
    all: applications.length,
    pending: applications.filter((a) => a.decision === 'pending').length,
    shortlisted: applications.filter((a) => a.decision === 'shortlisted').length,
    rejected: applications.filter((a) => a.decision === 'rejected').length,
  }

  // The candidates to show, based on the chosen filter
  // Score used for sorting: scored candidates first (highest first), then not yet scored,
  // then candidates who did not meet a basic requirement
  function rankValue(a) {
    if (a.knockedOut) return -2
    if (a.evalStatus !== 'done') return -1
    return a.evaluation.overall
  }

  function compareCandidates(a, b) {
    if (sortBy === 'name') return a.candidateName.localeCompare(b.candidateName)
    if (sortBy === 'date') return new Date(b.createdAt) - new Date(a.createdAt)
    return rankValue(b) - rankValue(a)
  }

  // The candidates to show: the filter buttons, then the search box, then the sort
  const searchTerm = search.trim().toLowerCase()
  const visibleApplications = applications
    .filter((a) => filter === 'all' || a.decision === filter)
    .filter((a) => searchTerm === '' || a.candidateName.toLowerCase().includes(searchTerm) || (a.phone || '').includes(searchTerm))
    .sort(compareCandidates)

  async function loadAll() {
    try {
      const jobData = await api('/jobs/' + id)
      setJob(jobData)
      setQuestions(jobData.questions.map((q) => ({ text: q.text, skill: q.skill })))
      const apps = await api('/jobs/' + id + '/applications')
      setApplications(apps)
    } catch (err) {
      setError(err.message)
    }
  }

  async function loadApplications() {
    try {
      const apps = await api('/jobs/' + id + '/applications')
      setApplications(apps)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login')
      return
    }
    loadAll()
  }, [id])

  async function generateQuestions() {
    setError('')
    setMessage('')
    setBusy('generate')
    try {
      const data = await api('/jobs/' + id + '/generate-questions', 'POST')
      setJob(data)
      setQuestions(data.questions.map((q) => ({ text: q.text, skill: q.skill })))
      setMessage('Questions are ready. You can edit them and press Save.')
    } catch (err) {
      setError(err.message)
    }
    setBusy('')
  }

  async function saveQuestions() {
    setError('')
    setMessage('')
    setBusy('save')
    try {
      const data = await api('/jobs/' + id + '/questions', 'PUT', { questions })
      setJob(data)
      setMessage('Questions saved.')
    } catch (err) {
      setError(err.message)
    }
    setBusy('')
  }

  function changeQuestion(index, text) {
    const copy = questions.slice()
    copy[index] = { text: text, skill: copy[index].skill }
    setQuestions(copy)
  }

  function copyLink() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(applyLink)
      setMessage('Link copied. Share it with candidates.')
    }
  }

  function startEditing() {
    setForm({
      title: job.title,
      city: job.city,
      pay: job.pay || '',
      requirements: job.requirements || '',
      language: job.language || 'Hinglish',
    })
    setEditing(true)
    setError('')
    setMessage('')
  }

  function changeForm(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function saveJobDetails(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const data = await api('/jobs/' + id, 'PATCH', form)
      setJob(data)
      setEditing(false)
      setMessage('Job details saved.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function setJobStatus(status) {
    setError('')
    setMessage('')
    try {
      const data = await api('/jobs/' + id, 'PATCH', { status })
      setJob(data)
      setMessage(status === 'closed'
        ? 'Job closed. The apply link now says it is no longer accepting applications.'
        : 'Job reopened. Candidates can apply again.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function decide(applicationId, decision) {
    setError('')
    try {
      await api('/applications/' + applicationId + '/decision', 'PATCH', { decision })
      loadApplications()
    } catch (err) {
      setError(err.message)
    }
  }

  async function rescore(applicationId) {
    setError('')
    setMessage('')
    setBusy(applicationId)
    try {
      await api('/applications/' + applicationId + '/rescore', 'POST')
      await loadApplications()
    } catch (err) {
      setError(err.message)
    }
    setBusy('')
  }

  async function removeCandidate(applicationId) {
    if (!window.confirm('Delete this candidate and all their data?')) {
      return
    }
    setError('')
    try {
      await api('/applications/' + applicationId, 'DELETE')
      loadApplications()
    } catch (err) {
      setError(err.message)
    }
  }

  // Builds a CSV file from the candidates on screen and downloads it
  function downloadCandidates() {
    const header = ['Name', 'Phone', 'Decision', 'Status', 'Score (out of 100)', 'Summary', 'Risks']
    const rows = applications.map((a) => [
      a.candidateName,
      a.phone,
      a.decision,
      a.knockedOut ? 'Basic requirement not met' : a.evalStatus === 'done' ? 'Scored' : 'Not scored yet',
      a.evalStatus === 'done' && !a.knockedOut ? a.evaluation.overall : '',
      a.evalStatus === 'done' && !a.knockedOut ? a.evaluation.summary : '',
      a.evalStatus === 'done' && !a.knockedOut ? (a.evaluation.risks || []).join('; ') : '',
    ])

    const lines = [header, ...rows].map((row) => row.map(csvCell).join(','))
    const csv = lines.join('\r\n')

    // Add a byte-order mark so Excel reads Hindi and other non-English text correctly
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'kaamsetu-candidates-' + id + '.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  // Creates one CSV file for a single candidate: a row per question, plus a summary row
  function downloadOneCandidate(a) {
    const ev = a.evaluation || {}
    const scores = ev.scores || []
    const header = ['Candidate', 'Phone', 'Decision', 'Question', 'Skill', 'Answer', 'Score (out of 10)', 'Reason', 'Evidence']

    const rows = (a.answers || []).map((ans, i) => {
      const s = scores[i] || {}
      return [a.candidateName, a.phone, a.decision, ans.question, ans.skill, ans.answer, s.score, s.reason, s.evidence]
    })

    rows.push([
      a.candidateName,
      a.phone,
      a.decision,
      'OVERALL',
      '',
      '',
      ev.overall !== undefined ? ev.overall + ' (out of 100)' : '',
      ev.summary || '',
      (ev.risks || []).join('; '),
    ])

    const lines = [header, ...rows].map((row) => row.map(csvCell).join(','))
    const csv = lines.join('\r\n')

    // Make a safe file name from the candidate's name, plus a short id to keep it unique
    const slug = (a.candidateName || 'candidate').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'candidate'
    const filename = 'kaamsetu-' + slug + '-' + a._id.slice(-6) + '.csv'

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  if (!job) {
    return <div>{error ? <div className='error'>{error}</div> : <p>Loading...</p>}</div>
  }

  return (
    <div>
      <p><Link to='/dashboard'>&larr; Back to all jobs</Link></p>

      <div className='card'>
        <h2>{job.title}</h2>
        <p className='muted'>
          {job.city} {job.pay ? ' | ' + job.pay : ''} | Interview language: {job.language}
        </p>
        <p>{job.requirements}</p>
        <p>
          <span className={job.status === 'closed' ? 'badge badge-low' : 'badge badge-high'}>
            {job.status === 'closed' ? 'Closed' : 'Open'}
          </span>
        </p>
        <div>
          <button className='btn btn-light' onClick={startEditing}>Edit job details</button>
          {job.status === 'closed'
            ? <button className='btn btn-green' onClick={() => setJobStatus('open')}>Reopen job</button>
            : <button className='btn btn-red' onClick={() => setJobStatus('closed')}>Close job</button>}
        </div>
      </div>

      {editing && (
        <div className='card'>
          <h3>Edit job details</h3>
          <form onSubmit={saveJobDetails}>
            <label>Job title</label>
            <input value={form.title} onChange={(e) => changeForm('title', e.target.value)} />

            <label>City</label>
            <input value={form.city} onChange={(e) => changeForm('city', e.target.value)} />

            <label>Pay (optional)</label>
            <input value={form.pay} onChange={(e) => changeForm('pay', e.target.value)} />

            <label>What are you looking for?</label>
            <textarea value={form.requirements} onChange={(e) => changeForm('requirements', e.target.value)} />

            <label>Language of the interview</label>
            <select value={form.language} onChange={(e) => changeForm('language', e.target.value)}>
              <option>Hinglish</option>
              <option>Hindi</option>
              <option>English</option>
            </select>

            <button className='btn' type='submit'>Save changes</button>
            <button className='btn btn-light' type='button' onClick={() => setEditing(false)}>Cancel</button>
          </form>
        </div>
      )}

      {error && <div className='error'>{error}</div>}
      {message && <div className='notice'>{message}</div>}

      <div className='card'>
        <h3>1. Interview questions</h3>

        {questions.length === 0 ? (
          <p className='muted'>No questions yet. Let the AI write them for this job.</p>
        ) : (
          questions.map((q, i) => (
            <div key={i}>
              <label>Question {i + 1} <span className='muted'>({q.skill})</span></label>
              <input value={q.text} onChange={(e) => changeQuestion(i, e.target.value)} />
            </div>
          ))
        )}

        <button className='btn' onClick={generateQuestions} disabled={busy === 'generate'}>
          {busy === 'generate'
            ? 'AI is writing...'
            : questions.length === 0
              ? 'Generate questions with AI'
              : 'Regenerate with AI'}
        </button>
        {questions.length > 0 && (
          <button className='btn btn-light' onClick={saveQuestions} disabled={busy === 'save'}>
            {busy === 'save' ? 'Saving...' : 'Save my edits'}
          </button>
        )}
      </div>

      <div className='card'>
        <h3>2. Share the apply link</h3>
        {job.status === 'closed' && (
          <p className='muted'>This job is closed. The apply link shows that no applications are accepted.</p>
        )}
        {job.questions.length === 0 ? (
          <p className='muted'>Generate and save questions first. Then the link will work.</p>
        ) : (
          <div>
            <div className='link-box'>{applyLink}</div>
            <button className='btn' onClick={copyLink}>Copy link</button>
            <a className='btn btn-light' href={applyLink} target='_blank' rel='noreferrer'>Open as a candidate</a>
            <a className='btn btn-green' href={whatsappLink} target='_blank' rel='noreferrer'>Share on WhatsApp</a>
          </div>
        )}
      </div>

      <div className='card'>
        <div className='row'>
          <h3 style={{ margin: 0 }}>3. Candidates ({applications.length})</h3>
          <button className='btn btn-light' onClick={loadApplications}>Refresh</button>
        </div>
        <p className='muted'>
          The AI only recommends. You make the final decision. Candidates are ranked by AI score.
        </p>

        {applications.length === 0 && <p className='muted'>No candidates yet.</p>}

        {applications.length > 0 && (
          <div>
            <button className='btn btn-light' onClick={downloadCandidates}>
              Download candidates (CSV)
            </button>
            <p className='muted'>
              The file contains candidate names and phone numbers. Share it only with people who need it.
            </p>
          </div>
        )}

        {applications.length > 0 && (
          <div>
            {[
              { key: 'all', label: 'All' },
              { key: 'pending', label: 'Pending' },
              { key: 'shortlisted', label: 'Shortlisted' },
              { key: 'rejected', label: 'Rejected' },
            ].map((f) => (
              <button
                key={f.key}
                className={filter === f.key ? 'btn' : 'btn btn-light'}
                onClick={() => setFilter(f.key)}
              >
                {f.label} ({counts[f.key]})
              </button>
            ))}
          </div>
        )}

        {applications.length > 0 && (
          <div className='candidate-tools'>
            <div>
              <label>Search candidates</label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Type a name or phone number'
              />
            </div>
            <div>
              <label>Sort by</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value='score'>Best score first</option>
                <option value='date'>Newest first</option>
                <option value='name'>Name, A to Z</option>
              </select>
            </div>
          </div>
        )}

        {applications.length > 0 && visibleApplications.length === 0 && (
          <p className='muted'>{searchTerm ? 'No candidates match your search.' : 'No candidates in this group yet.'}</p>
        )}

        {visibleApplications.map((a) => (
          <div className='card candidate' key={a._id}>
            <div className='row'>
              <div>
                <strong>{a.candidateName}</strong>
                <span className='muted'> {a.phone ? ' | ' + a.phone : ''}</span>
                {a.decision !== 'pending' && (
                  <span className='badge' style={{ marginLeft: 8 }}>{a.decision}</span>
                )}
              </div>
              <div>
                {a.knockedOut && <span className='badge badge-low'>Basic requirement not met</span>}
                {!a.knockedOut && a.evalStatus === 'done' && (
                  <span className={scoreClass(a.evaluation.overall)}>Score {a.evaluation.overall}/100</span>
                )}
                {!a.knockedOut && a.evalStatus !== 'done' && (
                  <span className='badge badge-mid'>Not scored yet</span>
                )}
              </div>
            </div>

            {a.integrity && (a.integrity.leftPage > 0 || a.integrity.pastes > 0) && (
              <p style={{ color: '#e6c35c', fontSize: 14 }}>
                Interview flags: left the page {a.integrity.leftPage} time(s), tried to paste {a.integrity.pastes} time(s).
              </p>
            )}
            {!a.knockedOut && a.evalStatus === 'done' && (
              <div>
                <p>{a.evaluation.summary}</p>
                {a.evaluation.strengths.length > 0 && (
                  <p className='muted'>Strengths: {a.evaluation.strengths.join(', ')}</p>
                )}
                {a.evaluation.risks.length > 0 && (
                  <p className='risk-text'>Risks: {a.evaluation.risks.join(', ')}</p>
                )}
              </div>
            )}

            {a.knockedOut && (
              <p className='muted'>
                Answered No to: {a.knockout.filter((k) => !k.answer).map((k) => k.question).join(' ')}
              </p>
            )}

            {!a.knockedOut && a.evalStatus !== 'done' && (
              <div>
                <p className='muted'>The AI was busy when this candidate applied. Try again.</p>
                <button className='btn' onClick={() => rescore(a._id)} disabled={busy === a._id}>
                  {busy === a._id ? 'Scoring...' : 'Run AI scoring'}
                </button>
              </div>
            )}

            <button className='btn btn-light' onClick={() => setOpenId(openId === a._id ? '' : a._id)}>
              {openId === a._id ? 'Hide answers' : 'Show answers and reasons'}
            </button>
            <button className='btn btn-green' onClick={() => decide(a._id, 'shortlisted')}>Shortlist</button>
            <button className='btn btn-red' onClick={() => decide(a._id, 'rejected')}>Reject</button>
            <button className='btn btn-light' onClick={() => removeCandidate(a._id)}>Delete data</button>
            <button className='btn btn-light' onClick={() => downloadOneCandidate(a)}>Download (CSV)</button>

            {openId === a._id && (
              <div style={{ marginTop: 12 }}>
                {a.answers.map((ans, i) => {
                  const s = a.evaluation && a.evaluation.scores && a.evaluation.scores[i]
                  return (
                    <div className='score-line' key={i}>
                      <strong>Q{i + 1}: {ans.question}</strong>
                      {ans.timedOut && <span className='muted'> (time ran out)</span>}
                      <div>Answer: {ans.answer || '(no answer)'}</div>
                      {s && (
                        <div className='muted'>
                          Score {s.score}/10 for {s.skill}. {s.reason}
                          {s.evidence ? ' Evidence: "' + s.evidence + '"' : ''}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
