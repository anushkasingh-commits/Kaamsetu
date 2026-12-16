import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  // useLocation makes the navbar update after every page change (for example after login)
  const location = useLocation()
  const token = localStorage.getItem('token')
  const name = localStorage.getItem('name')

  // Candidates on the apply page only see the logo
  const onApplyPage = location.pathname.startsWith('/apply')

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    navigate('/login')
  }

  return (
    <div className='navbar'>
      <Link to='/' className='brand'>KaamSetu</Link>
      {!onApplyPage && (
        <div>
          <Link to='/jobs'>Open jobs</Link>
          {token ? (
            <>
              <Link to='/dashboard'>Dashboard</Link>
              <span className='muted' style={{ color: '#ddd6fe', marginLeft: 16 }}>{name}</span>
              <button className='link-button' onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to='/login'>Login</Link>
              <Link to='/register'>Register</Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}
