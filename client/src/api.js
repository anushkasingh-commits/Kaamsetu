// Helper used by every page to talk to the backend.
// The backend address comes from the VITE_API_URL setting (see .env.example).

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export async function api(path, method, body) {
  const token = localStorage.getItem('token')

  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = 'Bearer ' + token
  }

  let res
  try {
    res = await fetch(API + '/api' + path, {
      method: method || 'GET',
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    throw new Error('Cannot reach the server. Is the backend running?')
  }

  let data = null
  try {
    data = await res.json()
  } catch (err) {
    data = null
  }

  if (!res.ok) {
    // Token expired or invalid: log out so the person can log in again
    if (res.status === 401 && token) {
      localStorage.removeItem('token')
      localStorage.removeItem('name')
    }
    throw new Error((data && data.message) || 'Something went wrong')
  }

  return data
}
