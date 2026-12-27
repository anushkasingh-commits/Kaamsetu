import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className='card'>
      <h2>Page not found</h2>
      <p className='muted'>The page you are looking for does not exist, or it may have moved.</p>
      <Link to='/' className='btn'>Go to the home page</Link>
      <Link to='/jobs' className='btn btn-light'>See open jobs</Link>
    </div>
  )
}
