import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Account from './pages/Account.jsx'
import Dashboard from './pages/Dashboard.jsx'
import JobDetail from './pages/JobDetail.jsx'
import Apply from './pages/Apply.jsx'
import Jobs from './pages/Jobs.jsx'
import Privacy from './pages/Privacy.jsx'
import NotFound from './pages/NotFound.jsx'

// Any signed-in account can open this page
function SignedInOnly({ children }) {
  if (!localStorage.getItem('token')) {
    return <Navigate to='/login' replace />
  }
  return children
}

// Only employer accounts can open this page. Candidates are sent to their account page.
// Accounts made before roles existed have no role saved, and they are employers.
function EmployerOnly({ children }) {
  if (!localStorage.getItem('token')) {
    return <Navigate to='/login' replace />
  }
  if (localStorage.getItem('role') === 'candidate') {
    return <Navigate to='/account' replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className='container'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/how-it-works' element={<HowItWorks />} />
          <Route path='/register' element={<Register />} />
          <Route path='/login' element={<Login />} />
          <Route path='/account' element={<SignedInOnly><Account /></SignedInOnly>} />
          <Route path='/dashboard' element={<EmployerOnly><Dashboard /></EmployerOnly>} />
          <Route path='/jobs/:id' element={<EmployerOnly><JobDetail /></EmployerOnly>} />
          <Route path='/jobs' element={<Jobs />} />
          <Route path='/apply/:jobId' element={<Apply />} />
          <Route path='/privacy' element={<Privacy />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
