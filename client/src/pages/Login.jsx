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
      localStorage.setItem('role', data.role)
      navigate(data.role === 'candidate' ? '/account' : '/dashboard')
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className='card login-card'>
      <h2>Log in</h2>
      <p className='muted'>Employers manage jobs and candidates. Candidates track their applications.</p>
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
