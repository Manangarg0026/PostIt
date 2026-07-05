import React, { useState, useRef } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const CreatePost = () => {
  const [caption, setCaption] = useState('')
  const [imageFile, setImageFile] = useState(null)   // the actual File object
  const [preview, setPreview] = useState(null)        // data URL for preview
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState({ show: false, type: '', msg: '' })

  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  /* ---- Toast helper ---- */
  const showToast = (type, msg) => {
    setToast({ show: true, type, msg })
    setTimeout(() => setToast({ show: false, type: '', msg: '' }), 3000)
  }

  /* ---- Handle file selection ---- */
  const applyFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WEBP, GIF).')
      return
    }
    setError('')
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleInputChange = (e) => {
    applyFile(e.target.files[0])
  }

  const removeImage = (e) => {
    e.stopPropagation()
    setImageFile(null)
    setPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  /* ---- Drag & drop ---- */
  const onDragOver  = (e) => { e.preventDefault(); setIsDragging(true)  }
  const onDragLeave = ()  => setIsDragging(false)
  const onDrop      = (e) => {
    e.preventDefault()
    setIsDragging(false)
    applyFile(e.dataTransfer.files[0])
  }

  /* ---- Submit ---- */
  const handleSubmit = async () => {
    setError('')

    if (!imageFile) {
      setError('Please add a photo before posting.')
      return
    }
    if (!caption.trim()) {
      setError('Write something about your photo.')
      return
    }

    // Build FormData manually so we control exactly what's sent
    const formData = new FormData()
    formData.append('image', imageFile)           // key must match multer field name
    formData.append('caption', caption.trim())

    setIsLoading(true)
    try {
      await axios.post('http://localhost:3000/create-post', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      showToast('success', 'Post published!')
      setTimeout(() => navigate('/feed'), 1000)
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.'
      showToast('error', msg)
    } finally {
      setIsLoading(false)
    }
  }

  const canPost = imageFile && caption.trim() && !isLoading

  return (
    <div className="create-layout">
      <div className="create-box">

        {/* Top bar */}
        <div className="create-topbar">
          <h2>Create post</h2>
          <button
            className="close-btn"
            onClick={() => navigate('/feed')}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* User row */}
        <div className="create-user-row">
          <div className="user-avatar">Y</div>
          <div className="user-meta">
            <strong>You</strong>
            <div className="audience-pill">🌍 Public ▾</div>
          </div>
        </div>

        {/* Caption */}
        <div className="caption-area">
          <textarea
            id="caption-input"
            placeholder="What's on your mind?"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={3}
          />
        </div>

        {/* Error message */}
        {error && <p className="field-error">⚠ {error}</p>}

        {/* Image upload zone */}
        <div
          className={`upload-zone ${isDragging ? 'dragging' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => !preview && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            id="image-input"
          />

          {preview ? (
            <div className="preview-wrap">
              <img src={preview} alt="Selected" className="preview-img" />
              <button
                className="preview-remove"
                onClick={removeImage}
                title="Remove photo"
                aria-label="Remove photo"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="upload-placeholder">
              <span className="upload-icon">🖼️</span>
              <p>Drag &amp; drop a photo, or <span className="link">browse</span></p>
              <span>PNG, JPG, WEBP up to 10MB</span>
            </div>
          )}
        </div>

        {/* Bottom toolbar */}
        <div className="create-toolbar">
          <button
            className={`toolbar-btn ${preview ? 'active' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            title="Add photo"
          >
            🖼️
          </button>
          <button className="toolbar-btn" title="Add emoji">😊</button>
          <button className="toolbar-btn" title="Tag people">👤</button>
          <div className="spacer" />
          <button
            className="post-btn"
            id="post-submit-btn"
            onClick={handleSubmit}
            disabled={!canPost}
          >
            {isLoading ? (
              <>
                <div className="spinner" />
                Posting…
              </>
            ) : (
              'Post'
            )}
          </button>
        </div>
      </div>

      {/* Toast */}
      <div className="toast-wrap">
        <div className={`toast ${toast.type} ${toast.show ? 'show' : ''}`}>
          {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      </div>
    </div>
  )
}

export default CreatePost