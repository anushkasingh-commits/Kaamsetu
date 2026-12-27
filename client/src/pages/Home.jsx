import React from 'react'
import { Link } from 'react-router-dom'

const highlights = [
  { title: 'Post a job', text: 'The AI writes five interview questions for you.' },
  { title: 'Share one link', text: 'Candidates apply on their phone, with no account.' },
  { title: 'Decide with reasons', text: 'Every score comes with a reason and a quote.' },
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
          <Link to='/how-it-works' className='btn btn-light btn-big'>How it works</Link>
        </div>
      </section>

      <section className='steps'>
        {highlights.map((h) => (
          <div className='card' key={h.title}>
            <h3>{h.title}</h3>
            <p className='muted'>{h.text}</p>
          </div>
        ))}
      </section>

      <p className='muted home-note'>
        A person always makes the final decision, and candidate data can be deleted at any time.
        Read the <Link to='/privacy'>privacy notice</Link> for details.
      </p>
    </div>
  )
}
