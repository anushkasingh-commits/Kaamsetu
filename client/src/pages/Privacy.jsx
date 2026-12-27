import React from 'react'
import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className='card'>
      <h2>Privacy notice</h2>
      <p className='muted'>KaamSetu, by Anushka Singh. Last updated: December 2026.</p>

      <p>
        This notice explains what information KaamSetu collects, why, who can see it, and how you can
        ask for it to be deleted. KaamSetu is a student project, and this notice describes how the app
        works. It has not been reviewed by a lawyer.
      </p>

      <h3>What candidates give us</h3>
      <ul>
        <li>Your name, and your phone number if you choose to add it.</li>
        <li>Your answers to three basic questions: whether you are 18 or older, whether you can work in the city, and whether you are available for the working hours.</li>
        <li>Your answers to the interview questions for the job you applied for.</li>
        <li>Your consent to the interview, given before you start.</li>
        <li>Two counts recorded during the interview: how many times you left the page, and how many times you tried to paste text. These are shown to the employer as signals to check, not as proof of anything.</li>
      </ul>

      <h3>What employers give us</h3>
      <ul>
        <li>Your name and email address, to create an account.</li>
        <li>Your password, stored only in scrambled (hashed) form.</li>
        <li>The details of the jobs you post.</li>
      </ul>

      <h3>Why we collect it</h3>
      <p>
        We collect this information so an employer can review applications for a job they posted, and
        so the AI can score each answer with a reason and a quote. Nothing is used for advertising.
      </p>

      <h3>Who can see it</h3>
      <ul>
        <li>Only the employer who posted the job can see that job's candidates, their answers, scores and interview counts.</li>
        <li>The AI scoring service receives the job requirements and the candidate's answers. It does not receive the candidate's name or phone number.</li>
        <li>Our hosting and database providers store the data so the app can run.</li>
      </ul>

      <h3>How long we keep it</h3>
      <p>
        Candidate data is kept until the employer deletes it, or until you ask us to delete it. Employers
        can delete a single candidate's data, or a whole job and all its candidates, from the job page.
      </p>

      <h3>Your choices</h3>
      <p>
        You can ask us what information we hold about you, ask us to correct it, or ask us to delete it.
        Send your request to <a href='mailto:anushkageetasingh@gmail.com'>anushkageetasingh@gmail.com</a>
        from the email or phone you used to apply, and we will act on it as soon as we can.
      </p>

      <h3>How we protect it</h3>
      <p>
        The app uses an encrypted connection. Passwords are stored only in hashed form. Access to the
        database is limited to the app itself.
      </p>

      <p>
        <Link to='/'>Back to the home page</Link>
      </p>
    </div>
  )
}
