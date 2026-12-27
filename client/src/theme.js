// Remembers the colour theme the visitor chose, and applies it to the page.
// The choice is saved in the browser, so it stays after a refresh.

const KEY = 'kaamsetu-theme'

export function getSavedTheme() {
  return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

export function saveTheme(theme) {
  localStorage.setItem(KEY, theme)
  applyTheme(theme)
}
