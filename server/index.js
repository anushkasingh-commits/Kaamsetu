// Entry point of the backend.
// It creates the Express server, connects to MongoDB and registers all routes.

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')

const authRoutes = require('./routes/auth')
const jobRoutes = require('./routes/jobs')
const applyRoutes = require('./routes/apply')
const applicationRoutes = require('./routes/applications')

const app = express()

// Needed on Render so the limiter sees the real visitor address
app.set('trust proxy', 1)

app.use(cors())
app.use(express.json())

// Test route: used to check that the server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'KaamSetu server is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/apply', applyRoutes)
app.use('/api/applications', applicationRoutes)

const PORT = process.env.PORT || 5001

if (!process.env.JWT_SECRET) {
  console.log('Warning: JWT_SECRET is missing in .env, login will not work')
}
if (!process.env.LLM_API_KEY) {
  console.log('Note: LLM_API_KEY is empty, AI features will show a message until you add it')
}

// Connect to MongoDB first, then start listening
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => {
      console.log('Server running on port ' + PORT)
    })
  })
  .catch((err) => {
    console.log('MongoDB connection failed:', err.message)
  })
