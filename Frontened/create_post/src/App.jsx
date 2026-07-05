import React from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import CreatePost from './pages/createpost.jsx'
import Feed from './pages/feed.jsx'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const onFeed = location.pathname === '/feed'

  return (
    <nav className="navbar">
      <Link to="/feed" className="navbar-brand">
        Post<span>It</span>
      </Link>
      <div className="navbar-right">
        {onFeed ? (
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            + New Post
          </button>
        ) : (
          <button className="btn btn-outline" onClick={() => navigate('/feed')}>
            ← Feed
          </button>
        )}
      </div>
    </nav>
  )
}

const App = () => {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path='/' element={<CreatePost />} />
        <Route path='/feed' element={<Feed />} />
      </Routes>
    </div>
  )
}

export default App