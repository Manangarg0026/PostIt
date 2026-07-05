import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

/* ---- Helpers ---- */
const NAMES   = ['Priya S.', 'Rahul M.', 'Ananya K.', 'Kiran P.', 'Sneha V.', 'Arjun D.']
const HANDLES = ['priya_s', 'rahul.m', 'ananya_k', 'kiran_p', 'sneha_v', 'arjun_d']
const TIMES   = ['Just now', '2 min ago', '18 min ago', '1 hr ago', '3 hrs ago', '6 hrs ago', 'Yesterday']

function getName(i)   { return NAMES[i % NAMES.length] }
function getHandle(i) { return HANDLES[i % HANDLES.length] }
function getTime(i)   { return TIMES[i % TIMES.length] }
function getLikes(i)  { return 8 + i * 13 }

/* Highlight hashtags in caption */
function parseCaption(text) {
  if (!text) return null
  return text.split(/(\s)/).map((word, idx) =>
    word.startsWith('#')
      ? <span key={idx} className="hashtag">{word}</span>
      : word
  )
}

/* ---- Skeleton ---- */
const SkeletonCard = () => (
  <div className="skeleton-card">
    <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
      <div className="skel skel-avatar" />
      <div style={{ flex: 1 }}>
        <div className="skel skel-line" style={{ width: '40%' }} />
        <div className="skel skel-line" style={{ width: '25%' }} />
      </div>
    </div>
    <div className="skel skel-line" style={{ width: '75%', marginBottom: 6 }} />
    <div className="skel skel-line" style={{ width: '55%' }} />
    <div className="skel skel-image" />
  </div>
)

/* ---- Post Card ---- */
const PostCard = ({ post, index }) => {
  const [liked, setLiked] = useState(false)
  const [likes, setLikes] = useState(getLikes(index))
  const [saved, setSaved] = useState(false)

  const toggleLike = () => {
    setLiked(p => !p)
    setLikes(p => liked ? p - 1 : p + 1)
  }

  const initial = getName(index).charAt(0)

  return (
    <div className="post-card">

      {/* Header */}
      <div className="post-header">
        <div className={`post-avatar color-${index % 6}`}>{initial}</div>
        <div className="post-meta">
          <span className="post-username">{getName(index)}</span>
          <span className="post-time">{getHandle(index)} · {getTime(index)}</span>
        </div>
        <button className="post-more-btn" aria-label="More options">···</button>
      </div>

      {/* Caption */}
      {post.caption && (
        <p className="post-caption">{parseCaption(post.caption)}</p>
      )}

      {/* Image */}
      {post.image && (
        <img
          src={post.image}
          alt={post.caption || 'Post'}
          className="post-img"
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
      )}

      {/* Actions */}
      <div className="post-actions">
        <button
          className={`action-btn ${liked ? 'liked' : ''}`}
          onClick={toggleLike}
          id={`like-${post._id}`}
          aria-label={liked ? 'Unlike' : 'Like'}
        >
          <span className="icon">{liked ? '❤️' : '🤍'}</span>
          {likes}
        </button>

        <button className="action-btn" id={`comment-${post._id}`} aria-label="Comment">
          <span className="icon">💬</span>
          {2 + index}
        </button>

        <button className="action-btn" id={`share-${post._id}`} aria-label="Share">
          <span className="icon">↗</span>
          Share
        </button>

        <div className="action-spacer" />

        <button
          className={`action-btn ${saved ? 'liked' : ''}`}
          onClick={() => setSaved(p => !p)}
          id={`save-${post._id}`}
          aria-label={saved ? 'Unsave' : 'Save'}
        >
          <span className="icon">{saved ? '🔖' : '🏷️'}</span>
        </button>
      </div>
    </div>
  )
}

/* ---- Feed Page ---- */
const Feed = () => {
  const [posts, setPosts]     = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get('http://localhost:3000/fetch-post')
      .then(res => setPosts(res.data.posts || []))
      .catch(err => {
        console.error('Failed to fetch posts:', err)
        setPosts([])
      })
      .finally(() => setTimeout(() => setLoading(false), 500))
  }, [])

  return (
    <div className="feed-page">
      <div className="feed-container">

        {/* Create-post prompt at top of feed */}
        <div className="create-prompt">
          <div className="post-avatar color-0" style={{ width: 36, height: 36, fontSize: '0.8rem', flexShrink: 0 }}>Y</div>
          <textarea
            readOnly
            placeholder="What's on your mind?"
            onClick={() => navigate('/')}
            onFocus={() => navigate('/')}
          />
          <div className="prompt-actions">
            <button className="prompt-icon-btn" onClick={() => navigate('/')} title="Add photo">🖼️</button>
          </div>
        </div>

        {/* Posts */}
        {loading ? (
          [1, 2, 3].map(i => <SkeletonCard key={i} />)
        ) : posts.length > 0 ? (
          posts.map((post, idx) => (
            <PostCard key={post._id} post={post} index={idx} />
          ))
        ) : (
          <div className="empty-state">
            <span className="empty-icon">📷</span>
            <h3>No posts yet</h3>
            <p>Share your first photo with everyone.</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              + Create Post
            </button>
          </div>
        )}
      </div>

      {/* Toast (for errors that might come from parent nav) */}
    </div>
  )
}

export default Feed
