import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function loadJobs() {
      try {
        const data = await api('/apply')
        setJobs(data)
      } catch (err) {
        setError(err.message)
      }
      setLoaded(true)
    }
    loadJobs()
  }, [])

  // Filter by job title or city, typed by the candidate
  const term = search.trim().toLowerCase()
  const shown = jobs.filter((j) =>
    term === '' || j.title.toLowerCase().includes(term) || j.city.toLowerCase().includes(term)
  )

  return (
    <div>
      <div className='card'>
        <h2>Open jobs</h2>
        <p className='muted'>Find a job, read the details, and apply on your phone. A candidate account is needed to apply.</p>
        <label>Search by job or city</label>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Example: Delhi or Store'
        />
      </div>

      {error && <div className='error'>{error}</div>}
      {!loaded && <p className='muted'>Loading jobs...</p>}
      {loaded && shown.length === 0 && (
        <p className='muted'>No open jobs match your search right now.</p>
      )}

      {shown.map((job) => (
        <div className='card' key={job._id}>
          <div className='row'>
            <div>
              <h3 style={{ marginBottom: 4 }}>
                {job.title}
                {job.alreadyApplied && <span className='badge badge-high' style={{ marginLeft: 10 }}>Applied</span>}
              </h3>
              <span className='muted'>
                {job.city}{job.pay ? ' | ' + job.pay : ''} | Interview in {job.language}
              </span>
            </div>
            {job.alreadyApplied ? (
              <Link to='/account' className='btn btn-light'>View status</Link>
            ) : (
              <Link to={'/apply/' + job._id} className='btn'>Apply</Link>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
