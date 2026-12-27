import React from 'react'
import { Link } from 'react-router-dom'

// Shown at the bottom of every page
export default function Footer() {
  return (
    <div className='site-footer'>
      <p>KaamSetu, an AI hiring screener built by Anushka Singh.</p>
      <p>
        <Link to='/privacy'>Privacy notice</Link>
        {' | '}
        <a href='mailto:anushkageetasingh@gmail.com'>anushkageetasingh@gmail.com</a>
      </p>
    </div>
  )
}
