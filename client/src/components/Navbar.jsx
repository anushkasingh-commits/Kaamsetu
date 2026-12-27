import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'

export default function Navbar() {
  const navigate = useNavigate()
  // useLocation makes the navbar update after every page change (for example after login)
  const location = useLocation()
  const token = localStorage.getItem('token')
  const name = localStorage.getItem('name')

  // Candidates on the apply page only see the logo and the theme switch
  const onApplyPage = location.pathname.startsWith('/apply')

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    navigate('/login')
  }

  return (
    <div className='navbar'>
      <Link to='/' className='brand'>KaamSetu</Link>
      <div className='nav-links'>
        {!onApplyPage && (
          <>
            <Link to='/how-it-works'>How it works</Link>
            <Link to='/jobs'>Open jobs</Link>
            {token ? (
              <>
                <Link to='/dashboard'>Dashboard</Link>
                <span className='nav-user'>{name}</span>
                <button className='link-button' onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                <Link to='/login'>Login</Link>
                <Link to='/register'>Register</Link>
              </>
            )}
          </>
        )}
        <ThemeToggle />
      </div>
    </div>
  )
}
