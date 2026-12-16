import React from 'react'
import { Link } from 'react-router-dom'

const steps = [
  { title: 'Create a job', text: 'Describe the role in plain words. The AI writes five interview questions in seconds.' },
  { title: 'Share one link', text: 'Send the link on WhatsApp. Candidates apply on their phone, with no account needed.' },
  { title: 'Review with reasons', text: 'Every score comes with a short reason and a quote from the answer, so you can check it.' },
]

const promises = [
  'The AI never sees a candidate\'s name or phone number.',
  'Candidates give consent and are told an AI is used.',
  'A person makes every final decision.',
  'Delete any candidate\'s data in one click.',
]

export default function Home() {
  return (
    <div>
      <section className='card hero'>
        <p className='kicker'>AI hiring for small employers</p>
        <h1 className='hero-title'>
          Hire frontline staff faster, <span className='hero-accent'>with reasons you can trust</span>
        </h1>
        <p className='lead'>
          Post a job, share one link, and let the AI interview applicants in Hindi, English or Hinglish.
          You get a ranked shortlist, and you make the final call.
        </p>
        <div className='hero-actions'>
          <Link to='/register' className='btn btn-big'>Get started</Link>
          <Link to='/login' className='btn btn-light btn-big'>I have an account</Link>
        </div>
      </section>

      <section className='steps'>
        {steps.map((s, i) => (
          <div className='card' key={s.title}>
            <span className='step-num'>{String(i + 1).padStart(2, '0')}</span>
            <h3>{s.title}</h3>
            <p className='muted'>{s.text}</p>
          </div>
        ))}
      </section>

      <section className='card'>
        <h2>Fair and safe by design</h2>
        <ul className='promise-list'>
          {promises.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
