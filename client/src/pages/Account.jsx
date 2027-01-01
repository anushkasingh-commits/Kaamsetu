import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

// The words a candidate sees for each application
function statusLabel(app) {
  if (app.knockedOut) return 'Did not meet a basic requirement'
  if (app.decision === 'shortlisted') return 'Shortlisted'
  if (app.decision === 'rejected') return 'Not selected'
  return 'Under review'
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Account() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [applications, setApplications] = useState([])
  const [error, setError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function loadAll() {
      try {
        const me = await api('/auth/me')
        setProfile(me)
        if (me.role === 'candidate') {
          const list = await api('/my-applications')
          setApplications(list)
        }
      } catch (err) {
        setError(err.message)
      }
    }
    loadAll()
  }, [])

  function clearLogin() {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    localStorage.removeItem('role')
  }

  function logout() {
    clearLogin()
    navigate('/login')
  }

  async function deleteAccount(e) {
    e.preventDefault()
    setDeleteError('')
    setDeleting(true)
    try {
      await api('/auth/delete-account', 'POST', { password: deletePassword })
      clearLogin()
      navigate('/')
    } catch (err) {
      setDeleteError(err.message)
    }
    setDeleting(false)
  }

  if (error) {
    return (
      <div className='card'>
        <h2>Your account</h2>
        <div className='error'>{error}</div>
        <Link to='/login' className='btn'>Log in again</Link>
      </div>
    )
  }

  if (!profile) {
    return <p>Loading...</p>
  }

  const isCandidate = profile.role === 'candidate'

  return (
    <div>
      <div className='card'>
        <h2>Your account</h2>
        <p><strong>{profile.name}</strong></p>
        <p className='muted'>{profile.email}</p>
        {profile.phone && <p className='muted'>Phone: {profile.phone}</p>}
        <p className='muted'>Account type: {isCandidate ? 'Candidate' : 'Employer'}</p>
        <Link to='/jobs' className='btn'>Browse open jobs</Link>
        <button className='btn btn-light' onClick={logout}>Log out</button>
      </div>

      {isCandidate && (
        <div className='card'>
          <h2>My applications</h2>
          {applications.length === 0 && (
            <p className='muted'>You have not applied to any job yet. <Link to='/jobs'>Browse open jobs</Link>.</p>
          )}
          {applications.map((app) => (
            <div key={app._id} className='score-line'>
              <strong>{app.jobTitle}</strong>
              <span className='muted'> | {app.city} | Applied on {formatDate(app.appliedOn)}</span>
              <div>
                <span className={app.decision === 'shortlisted' ? 'badge badge-high' : 'badge'}>
                  {statusLabel(app)}
                </span>
                {app.jobClosed && <span className='muted'> This job is closed.</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {isCandidate && (
        <div className='card'>
          <h2>Delete my account</h2>
          <p className='muted'>
            This permanently deletes your account and all your applications. Employers will no longer
            see them. This cannot be undone.
          </p>

          {!confirmingDelete && (
            <button className='btn btn-red' onClick={() => setConfirmingDelete(true)}>Delete my account</button>
          )}

          {confirmingDelete && (
            <form onSubmit={deleteAccount}>
              <label>Enter your password to confirm</label>
              <input type='password' value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />

              {deleteError && <div className='error'>{deleteError}</div>}

              <button className='btn btn-red' type='submit' disabled={deleting || deletePassword.length === 0}>
                {deleting ? 'Deleting...' : 'Yes, delete everything'}
              </button>
              <button className='btn btn-light' type='button' onClick={() => { setConfirmingDelete(false); setDeleteError(''); setDeletePassword('') }}>
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
