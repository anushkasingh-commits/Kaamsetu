import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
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
    <div className='card login-card'>
      <h2>Employer login</h2>
      <p className='muted'>Sign in to review applicants and manage your jobs.</p>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Password</label>
        <input type='password' value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <div className='error'>{error}</div>}

        <button className='btn' type='submit' disabled={loading}>
          {loading ? 'Please wait...' : 'Log in'}
        </button>
      </form>
      <p className='muted'>
        New here? <Link to='/register'>Create an account</Link>
      </p>
    </div>
  )
}
