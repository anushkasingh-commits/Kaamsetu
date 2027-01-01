import React from 'react'
import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className='card'>
      <h2>Privacy notice</h2>
      <p className='muted'>KaamSetu, by Anushka Singh. Last updated: January 2027.</p>

      <p>
        This notice explains what information KaamSetu collects, why, who can see it, and how you can
        ask for it to be deleted. KaamSetu is a student project, and this notice describes how the app
        works. It has not been reviewed by a lawyer.
      </p>

      <h3>What candidates give us</h3>
      <ul>
        <li>Your name, email address, and a 10-digit mobile number. The mobile number is used to keep one candidate account per phone number.</li>
        <li>Your password, stored only in scrambled (hashed) form.</li>
        <li>Your answers to three basic questions: whether you are 18 or older, whether you can work in the city, and whether you are available for the working hours.</li>
        <li>Your answers to the interview questions for each job you apply to.</li>
        <li>Your consent to each interview, given before you start.</li>
        <li>Two counts recorded during each interview: how many times you left the page, and how many times you tried to paste text. Whether an answer ran out of time is also recorded. These are shown to the employer as signals to check, not as proof of anything.</li>
      </ul>

      <h3>What employers give us</h3>
      <ul>
        <li>Your name and email address, to create an account.</li>
        <li>Your password, stored only in scrambled (hashed) form.</li>
        <li>The details of the jobs you post, and the interview questions for them.</li>
      </ul>

      <h3>Why we collect it</h3>
      <p>
        We collect this information so an employer can review applications for a job they posted, and
        so the AI can score each answer with a reason and a quote. Candidates use their account to apply,
        to see the status of their applications, and to apply to each job only once. Nothing is used for advertising.
      </p>

      <h3>Who can see it</h3>
      <ul>
        <li>The employer who posted a job can see that job's candidates, their answers, scores and interview counts.</li>
        <li>A candidate can see their own profile and the status of their own applications: under review, shortlisted, not selected, or did not meet a basic requirement. Candidates never see scores, interview counts or other candidates.</li>
        <li>The AI scoring service, Groq, receives the job requirements and the candidate's answers. It does not receive the candidate's name or phone number.</li>
        <li>Our hosting and database providers store the data so the app can run: Vercel for the website, Render for the server, and MongoDB Atlas for the database.</li>
      </ul>

      <h3>How long we keep it</h3>
      <p>
        Application data is kept until the employer deletes the candidate's data or the job, or until you
        ask us to delete it. Candidate accounts are kept until you ask us to delete the account. Employers
        can delete a single candidate's data, or a whole job and all its candidates, from the job page.
      </p>

      <h3>Your choices</h3>
      <p>
        You can ask us what information we hold about you, ask us to correct it, or ask us to delete it.
        Send your request to <a href='mailto:anushkageetasingh@gmail.com'>anushkageetasingh@gmail.com</a>,
        from the email address on your account, and we will act on it as soon as we can. Candidates can delete their own account from My account, which also deletes their applications. You can also ask us by email.
      </p>

      <h3>How we protect it</h3>
      <p>
        The app uses an encrypted connection. Passwords are stored only in hashed form. Employer pages and
        candidate pages are each checked on the server, so one kind of account cannot open the other's pages.
        Each candidate account can apply to a job only once.
      </p>

      <p>
        <Link to='/'>Back to the home page</Link>
      </p>
    </div>
  )
}
