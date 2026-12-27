import React from 'react'
import { Link } from 'react-router-dom'

const employerSteps = [
  { title: 'Create a job', text: 'Add the title, city, pay, what you are looking for, and the interview language.' },
  { title: 'Generate and edit the questions', text: 'The AI writes five interview questions in seconds. Change any of them before you save.' },
  { title: 'Share one link', text: 'Copy the apply link, or share it on WhatsApp with one click. Candidates need no account.' },
  { title: 'Review the ranked list', text: 'Candidates are sorted by score. Open any candidate to see each answer, its score, a reason and a quote.' },
  { title: 'Make the decision', text: 'Shortlist, reject or leave as pending. You can delete a candidate\'s data, or a whole job, at any time.' },
]

const candidateSteps = [
  { title: 'Open the link on your phone', text: 'No account or password is needed. Browse other open jobs on the Open jobs page.' },
  { title: 'Read the notice and give consent', text: 'You are told an AI is used, and you agree before the interview starts.' },
  { title: 'Answer three basic questions', text: 'Yes or No questions about age, location and availability.' },
  { title: 'Answer the interview questions', text: 'Each question has 3 minutes. Please type your answers in your own words.' },
  { title: 'Submit', text: 'Your answers go to the employer. You will not see a score.' },
]

const aiDoes = [
  'Scores each answer from 0 to 10, with a short reason and a quote from the answer.',
  'Works only from the job requirements and the answers. It never sees a name or phone number.',
  'Checks each response is in the right format, and asks again if it is not.',
]

const aiDoesNot = [
  'It does not decide who is hired. It recommends, and the employer decides.',
  'It can make mistakes, so the employer should check the reasons before acting on a score.',
  'It does not see or record video or audio of candidates.',
]

export default function HowItWorks() {
  return (
    <div>
      <section className='card'>
        <h2>How KaamSetu works</h2>
        <p className='lead'>
          KaamSetu lets a small employer interview many candidates at once, without calling each one.
          Here is what happens on each side, and what the AI does and does not do.
        </p>
      </section>

      <section className='card'>
        <h2>For employers</h2>
        <ol className='step-list'>
          {employerSteps.map((s) => (
            <li key={s.title}>
              <strong>{s.title}.</strong> <span className='muted'>{s.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className='card'>
        <h2>For candidates</h2>
        <ol className='step-list'>
          {candidateSteps.map((s) => (
            <li key={s.title}>
              <strong>{s.title}.</strong> <span className='muted'>{s.text}</span>
            </li>
          ))}
        </ol>
        <p className='muted'>
          During the interview, the app records how many times a candidate leaves the page and how many
          times they try to paste text. The employer sees these counts as signals to check, not as proof.
        </p>
      </section>

      <section className='card'>
        <h2>What the AI does</h2>
        <ul className='plain-list'>
          {aiDoes.map((item) => <li key={item}>{item}</li>)}
        </ul>

        <h3>What the AI does not do</h3>
        <ul className='plain-list'>
          {aiDoesNot.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className='card'>
        <h2>Ready to try it?</h2>
        <Link to='/register' className='btn btn-big'>Get started</Link>
        <Link to='/jobs' className='btn btn-light btn-big'>See open jobs</Link>
        <p className='muted'>
          Read how your information is used in the <Link to='/privacy'>privacy notice</Link>.
        </p>
      </section>
    </div>
  )
}
