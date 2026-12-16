import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await api('/auth/register', 'POST', { name, email, password })
      // Log in straight away after registering
      const data = await api('/auth/login', 'POST', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('name', data.name)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className='card'>
      <h2>Employer register</h2>
      <form onSubmit={handleSubmit}>
        <label>Your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder='Example: Ravi Sharma' />

        <label>Email</label>
        <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} placeholder='you@example.com' />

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
