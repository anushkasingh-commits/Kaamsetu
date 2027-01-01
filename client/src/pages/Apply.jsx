import React, { useState, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'

// Time allowed for each interview question, in seconds (3 minutes)
const TIME_LIMIT = 180

export default function Apply() {
  const { jobId } = useParams()
  const isCandidate = localStorage.getItem('token') && localStorage.getItem('role') === 'candidate'
  const [job, setJob] = useState(null)
  const [step, setStep] = useState('loading') // loading, notLoggedIn, alreadyApplied, intro, chat, done, missing
  const [name, setName] = useState(localStorage.getItem('name') || '')
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [knockout, setKnockout] = useState([])
  const [answers, setAnswers] = useState([])
  const [timedOutFlags, setTimedOutFlags] = useState([])
  const [current, setCurrent] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [sending, setSending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(TIME_LIMIT)

  // Integrity counts. Kept in refs so the event handlers always see the latest value.
  const pastesRef = useRef(0)
  const leftPageRef = useRef(0)
  const [leftPageCount, setLeftPageCount] = useState(0)

  useEffect(() => {
    async function loadJob() {
      try {
        const data = await api('/apply/' + jobId)
        setJob(data)
        setKnockout(data.knockoutQuestions.map(() => null))

        if (!isCandidate) {
          setStep('notLoggedIn')
        } else if (data.alreadyApplied) {
          setStep('alreadyApplied')
        } else {
          // Fill in the phone number from the candidate's account
          try {
            const me = await api('/auth/me')
            setPhone(me.phone || '')
            setName(me.name || '')
          } catch (err) {
            // The name from the login is still used if this fails
          }
          setStep('intro')
        }
      } catch (err) {
        setError(err.message)
        setStep('missing')
      }
    }
    loadJob()
  }, [jobId])

  // While the interview is open, count each time the candidate leaves the page
  useEffect(() => {
    if (step !== 'chat') return undefined

    // A tab switch can fire both events, so ignore a second count within 1.5 seconds
    let lastCounted = 0
    function count() {
      const now = Date.now()
      if (now - lastCounted < 1500) return
      lastCounted = now
      leftPageRef.current += 1
      setLeftPageCount(leftPageRef.current)
    }
    function onVisibility() {
      if (document.hidden) count()
    }
    function onBlur() {
      count()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onBlur)
    }
  }, [step])

  const questionIndex = answers.length
  const finished = job ? questionIndex >= job.questions.length : false

  // Each new question starts with a full timer
  useEffect(() => {
    if (step === 'chat') {
      setSecondsLeft(TIME_LIMIT)
    }
  }, [step, questionIndex])

  // Count the timer down once per second while a question is open
  useEffect(() => {
    if (step !== 'chat' || finished || sending) return undefined
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [step, questionIndex, finished, sending])

  // When the time runs out, save the answer as it stands and move on
  useEffect(() => {
    if (step === 'chat' && !finished && !sending && secondsLeft <= 0) {
      saveAnswer(current, true)
    }
  }, [secondsLeft])

  // Pasting is turned off so answers must be typed
  function blockPaste(e) {
    e.preventDefault()
    pastesRef.current += 1
    setNotice('Pasting is turned off. Please type your answer.')
  }

  function blockDrop(e) {
    e.preventDefault()
  }

  function setKnockoutAnswer(index, value) {
    const copy = knockout.slice()
    copy[index] = value
    setKnockout(copy)
  }

  function startInterview() {
    setError('')
    if (name.trim().length < 2) {
      setError('Please enter your name')
      return
    }
    if (knockout.some((k) => k === null)) {
      setError('Please answer all the basic questions with Yes or No')
      return
    }
    if (!consent) {
      setError('Please tick the box to give your consent')
      return
    }
    setStep('chat')
  }

  async function submitAll(allAnswers, flags) {
    setSending(true)
    setError('')
    try {
      await api('/apply/' + jobId, 'POST', {
        phone: phone,
        consent: consent,
        knockout: knockout,
        answers: allAnswers,
        timedOut: flags,
        integrity: {
          pastes: pastesRef.current,
          leftPage: leftPageRef.current,
        },
      })
      setStep('done')
    } catch (err) {
      setError(err.message)
    }
    setSending(false)
  }

  // Saves one answer. wasTimedOut is true when the time ran out before the candidate sent it.
  function saveAnswer(text, wasTimedOut) {
    const allAnswers = answers.concat([text.trim()])
    const allFlags = timedOutFlags.concat([wasTimedOut])
    setAnswers(allAnswers)
    setTimedOutFlags(allFlags)
    setCurrent('')
    setError('')
    setNotice(wasTimedOut ? 'Time is up for this question. Your answer was saved as it was.' : '')

    // After the last question, send everything to the server
    if (allAnswers.length === job.questions.length) {
      submitAll(allAnswers, allFlags)
    }
  }

  function sendAnswer() {
    if (current.trim().length === 0) {
      setError('Please type your answer')
      return
    }
    saveAnswer(current, false)
  }

  // Shows the time left as m:ss
  function formatTime(total) {
    const safe = Math.max(total, 0)
    const minutes = Math.floor(safe / 60)
    const seconds = String(safe % 60).padStart(2, '0')
    return minutes + ':' + seconds
  }

  if (step === 'loading') {
    return <p>Loading...</p>
  }

  if (step === 'missing') {
    return (
      <div className='card'>
        <h2>Sorry</h2>
        <p>{error || 'This job is not available.'}</p>
      </div>
    )
  }

  if (step === 'notLoggedIn') {
    return (
      <div className='card'>
        <h2>{job.title}</h2>
        <p className='muted'>{job.city} {job.pay ? ' | ' + job.pay : ''}</p>
        <p>To apply, log in with a candidate account. You can apply to each job once, and track your application under My account.</p>
        <Link to='/login' className='btn'>Log in</Link>
        <Link to='/register' className='btn btn-light'>Create a candidate account</Link>
      </div>
    )
  }

  if (step === 'alreadyApplied') {
    return (
      <div className='card'>
        <h2>{job.title}</h2>
        <p>You have already applied to this job. You can see its status under My account.</p>
        <Link to='/account' className='btn'>Go to My account</Link>
      </div>
    )
  }

  if (step === 'done') {
    return (
      <div className='card'>
        <h2>Thank you, {name}!</h2>
        <p>Your application for {job.title} has been submitted. You can follow its status under My account.</p>
        <Link to='/account' className='btn'>Go to My account</Link>
      </div>
    )
  }

  if (step === 'intro') {
    return (
      <div className='card'>
        <h2>{job.title}</h2>
        <p className='muted'>
          {job.city} {job.pay ? ' | ' + job.pay : ''}
        </p>

        <div className='notice'>
          This interview is run by an AI assistant. It reads your answers and gives the employer
          a score and a short summary. The AI does not see your name or phone number. A person
          makes the final decision.
        </div>

        <div className='notice'>
          During the interview, pasting answers is turned off, leaving this page is recorded for
          the employer, and each question has 3 minutes. Please answer in your own words.
        </div>

        <p className='muted'>
          Read how your information is used in the <Link to='/privacy'>privacy notice</Link>.
        </p>

        <label>Your name</label>
        <input value={name} readOnly />

        <label>Phone number (the employer will use it to contact you)</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />

        <h3 style={{ marginTop: 20 }}>Basic questions</h3>
        {job.knockoutQuestions.map((q, i) => (
          <div key={i}>
            <div>{q}</div>
            <label className='inline-label'>
              <input type='radio' name={'k' + i} checked={knockout[i] === true} onChange={() => setKnockoutAnswer(i, true)} />
              Yes
            </label>
            <label className='inline-label'>
              <input type='radio' name={'k' + i} checked={knockout[i] === false} onChange={() => setKnockoutAnswer(i, false)} />
              No
            </label>
          </div>
        ))}

        <label className='inline-label' style={{ marginTop: 20 }}>
          <input type='checkbox' checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I agree that my answers and details are stored and read by an AI and by this employer
          only to decide about this job. I know the employer can delete my data.
        </label>

        {error && <div className='error'>{error}</div>}

        <button className='btn' onClick={startInterview}>Start interview</button>
      </div>
    )
  }

  // step === 'chat'
  return (
    <div className='card'>
      <h2>Interview for {job.title}</h2>
      <p className='muted'>
        Question {Math.min(questionIndex + 1, job.questions.length)} of {job.questions.length}. Answer in{' '}
        {job.language}. Short answers are fine.
      </p>

      {!finished && (
        <p className='muted'>
          Time left for this question: <strong>{formatTime(secondsLeft)}</strong>
        </p>
      )}

      {leftPageCount > 0 && (
        <div className='notice'>
          You have left this page {leftPageCount} time{leftPageCount === 1 ? '' : 's'}. This is recorded for the employer.
        </div>
      )}

      <div className='chat-box'>
        {job.questions.map((q, i) => {
          if (i > questionIndex) return null
          return (
            <div key={i}>
              <div className='bubble bubble-bot'>{q.text}</div>
              {answers[i] !== undefined && <div className='bubble bubble-me'>{answers[i] || '(no answer)'}</div>}
            </div>
          )
        })}
      </div>

      {notice && <div className='notice'>{notice}</div>}
      {error && <div className='error'>{error}</div>}

      {!finished && (
        <div>
          <textarea
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            onPaste={blockPaste}
            onDrop={blockDrop}
            placeholder='Type your answer here'
          />
          <button className='btn' onClick={sendAnswer}>
            {questionIndex === job.questions.length - 1 ? 'Send and finish' : 'Send'}
          </button>
        </div>
      )}

      {finished && sending && <p>Submitting your answers...</p>}
      {finished && !sending && error && (
        <button className='btn' onClick={() => submitAll(answers, timedOutFlags)}>Try submitting again</button>
      )}
    </div>
  )
}
