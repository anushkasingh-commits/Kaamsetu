import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Register() {
  const navigate = useNavigate()
  const [role, setRole] = useState('employer')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    // A candidate needs a 10-digit phone number. Spaces and +91 are allowed.
    if (role === 'candidate' && phone.replace(/\D/g, '').slice(-10).length !== 10) {
      setError('Please enter a 10-digit phone number')
      return
    }

    setLoading(true)

    try {
      await api('/auth/register', 'POST', { name, email, password, role, phone })
      // Log in straight away after registering
      const data = await api('/auth/login', 'POST', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('name', data.name)
      localStorage.setItem('role', data.role)
      navigate(data.role === 'candidate' ? '/account' : '/dashboard')
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className='card'>
      <h2>Create an account</h2>

      <form onSubmit={handleSubmit}>
        <label>I am</label>
        <label className='inline-label'>
          <input type='radio' name='role' checked={role === 'employer'} onChange={() => setRole('employer')} />
          An employer, posting jobs
        </label>
        <label className='inline-label'>
          <input type='radio' name='role' checked={role === 'candidate'} onChange={() => setRole('candidate')} />
          A candidate, looking for work
        </label>

        <label>Your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder='Example: Ravi Sharma' />

        <label>Email</label>
        <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} placeholder='you@example.com' />

        {role === 'candidate' && (
          <>
            <label>Mobile number (10 digits, one account per number)</label>
            <input
              type='tel'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder='Example: 98xxxxxxx1'
            />
          </>
        )}

        <label>Password</label>
        <input type='password' value={password} onChange={(e) => setPassword(e.target.value)} placeholder='At least 6 characters' />

        {error && <div className='error'>{error}</div>}

        <button className='btn' type='submit' disabled={loading}>
          {loading ? 'Please wait...' : 'Create account'}
        </button>
      </form>
      <p className='muted'>
        Already have an account? <Link to='/login'>Log in</Link>
      </p>
    </div>
  )
}
