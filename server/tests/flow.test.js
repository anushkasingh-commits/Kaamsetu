// End-to-end test of the main flows.
// It starts the real server against a temporary in-memory database, so your real database is never touched.
// Run it from the server folder with:  npm test

const { test, before, after } = require('node:test')
const assert = require('node:assert')
const path = require('path')
const { spawn } = require('child_process')
const { MongoMemoryServer } = require('mongodb-memory-server')

const PORT = 5055
const BASE = 'http://localhost:' + PORT + '/api'

let mongod = null
let server = null

// Sends one request to the API and returns the status and the JSON reply
async function call(method, route, body, token) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = 'Bearer ' + token
  }
  const res = await fetch(BASE + route, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

before(async () => {
  mongod = await MongoMemoryServer.create()

  server = spawn('node', ['index.js'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      MONGO_URI: mongod.getUri(),
      PORT: String(PORT),
      JWT_SECRET: 'test-secret',
      // No AI key in tests: scoring fails safely and the application is still saved
      LLM_API_KEY: '',
    },
  })

  // Wait until the server says it is running
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The server did not start in time')), 60000)
    server.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Server running')) {
        clearTimeout(timer)
        resolve()
      }
    })
    server.stderr.on('data', (chunk) => process.stderr.write(chunk))
    server.on('exit', (code) => {
      clearTimeout(timer)
      reject(new Error('The server stopped with code ' + code))
    })
  })
})

after(async () => {
  if (server) {
    server.kill()
  }
  if (mongod) {
    await mongod.stop()
  }
})

test('employer creates a job, a candidate applies, the employer shortlists, and the candidate sees it', async () => {
  // Employer account, job and questions
  await call('POST', '/auth/register', { name: 'Test Employer', email: 'employer@test.local', password: 'secret123', role: 'employer' })
  const employer = await call('POST', '/auth/login', { email: 'employer@test.local', password: 'secret123' })
  assert.equal(employer.status, 200)
  const employerToken = employer.data.token

  const job = await call('POST', '/jobs', { title: 'Store Executive', city: 'Delhi', pay: '15000', requirements: 'Polite', language: 'English' }, employerToken)
  assert.equal(job.status, 201)
  const jobId = job.data._id

  const questions = await call('PUT', '/jobs/' + jobId + '/questions', {
    questions: [
      { text: 'Tell me about a difficult customer', skill: 'Customer Service' },
      { text: 'How do you manage a busy shift?', skill: 'Time Management' },
    ],
  }, employerToken)
  assert.equal(questions.status, 200)

  // Candidate account, then the job and the application
  const reg = await call('POST', '/auth/register', { name: 'Test Candidate', email: 'candidate@test.local', password: 'secret123', role: 'candidate', phone: '9876543210' })
  assert.equal(reg.status, 201)
  const candidate = await call('POST', '/auth/login', { email: 'candidate@test.local', password: 'secret123' })
  const candidateToken = candidate.data.token

  const details = await call('GET', '/apply/' + jobId, null, candidateToken)
  assert.equal(details.status, 200)
  assert.equal(details.data.alreadyApplied, false)

  const applyBody = {
    consent: true,
    knockout: [true, true, true],
    answers: ['I stayed calm and solved the problem.', 'I planned my shifts by priority.'],
    timedOut: [false, false],
    integrity: { pastes: 0, leftPage: 0 },
  }
  const apply = await call('POST', '/apply/' + jobId, applyBody, candidateToken)
  assert.equal(apply.status, 201)

  // One application per candidate per job
  const again = await call('POST', '/apply/' + jobId, applyBody, candidateToken)
  assert.equal(again.status, 400)

  const seen = await call('GET', '/apply/' + jobId, null, candidateToken)
  assert.equal(seen.data.alreadyApplied, true)

  // The candidate sees the status, but never the score
  const mine = await call('GET', '/my-applications', null, candidateToken)
  assert.equal(mine.data.length, 1)
  assert.equal(mine.data[0].decision, 'pending')
  assert.equal(mine.data[0].score, undefined)

  // The employer shortlists the candidate, and the candidate sees the change
  const list = await call('GET', '/jobs/' + jobId + '/applications', null, employerToken)
  assert.equal(list.data.length, 1)
  const decided = await call('PATCH', '/applications/' + list.data[0]._id + '/decision', { decision: 'shortlisted' }, employerToken)
  assert.equal(decided.status, 200)

  const updated = await call('GET', '/my-applications', null, candidateToken)
  assert.equal(updated.data[0].decision, 'shortlisted')
})

test('phone numbers and account types are checked', async () => {
  // One candidate account per phone number
  const first = await call('POST', '/auth/register', { name: 'First Person', email: 'first@test.local', password: 'secret123', role: 'candidate', phone: '9123456789' })
  assert.equal(first.status, 201)
  const second = await call('POST', '/auth/register', { name: 'Second Person', email: 'second@test.local', password: 'secret123', role: 'candidate', phone: '+91 91234 56789' })
  assert.equal(second.status, 400)

  // A candidate phone number must have 10 digits
  const short = await call('POST', '/auth/register', { name: 'Short Number', email: 'short@test.local', password: 'secret123', role: 'candidate', phone: '12345' })
  assert.equal(short.status, 400)

  // Each account type is refused on the other's pages
  const candidate = await call('POST', '/auth/login', { email: 'first@test.local', password: 'secret123' })
  const blockedJobs = await call('GET', '/jobs', null, candidate.data.token)
  assert.equal(blockedJobs.status, 403)

  await call('POST', '/auth/register', { name: 'Employer Two', email: 'employer2@test.local', password: 'secret123', role: 'employer' })
  const employer = await call('POST', '/auth/login', { email: 'employer2@test.local', password: 'secret123' })
  const blockedMine = await call('GET', '/my-applications', null, employer.data.token)
  assert.equal(blockedMine.status, 403)
})

test('a candidate can delete their account with the right password only', async () => {
  await call('POST', '/auth/register', { name: 'Leaving Person', email: 'leaving@test.local', password: 'secret123', role: 'candidate', phone: '9000000001' })
  const login = await call('POST', '/auth/login', { email: 'leaving@test.local', password: 'secret123' })
  const token = login.data.token

  const wrong = await call('POST', '/auth/delete-account', { password: 'not-the-password' }, token)
  assert.equal(wrong.status, 400)

  const right = await call('POST', '/auth/delete-account', { password: 'secret123' }, token)
  assert.equal(right.status, 200)

  const loginAgain = await call('POST', '/auth/login', { email: 'leaving@test.local', password: 'secret123' })
  assert.equal(loginAgain.status, 400)
})
