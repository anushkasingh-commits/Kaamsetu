import React, { useState } from 'react'
import { getSavedTheme, saveTheme } from '../theme.js'

// A button that switches between the dark and light themes
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getSavedTheme())

  function switchTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button className='theme-toggle' onClick={switchTheme} aria-label='Switch colour theme'>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
