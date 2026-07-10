import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { HiUpload, HiHeart, HiOutlineHeart, HiPlay, HiPhotograph, HiVideoCamera, HiMusicNote, HiX, HiExternalLink } from 'react-icons/hi'
import { Link } from 'react-router-dom'

const STORAGE_KEY = 'saman-fan-creations'

function getCreations() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') }
  catch { return [] }
}

function saveCreations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export default function GalleryPage() {
  const { user, login } = useAuth()
  const [creations, setCreations] = useState(getCreations)
  const [showUpload, setShowUpload] = useState(false)
  const [previewFull, setPreviewFull] = useState(null)

  // Upload form
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [type, setType] = useState('image')
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [filePreview, setFilePreview] = useState('')

  // Liked items
  const [liked, setLiked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('saman-gallery-liked') || '[]') }
    catch { return [] }
  })

  const toggleLike = (id) => {
    setLiked(prev => {
      const next = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      localStorage.setItem('saman-gallery-liked', JSON.stringify(next))
      return next
    })
  }

  const handleFileChange = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setFilePreview(reader.result)
    reader.readAsDataURL(f)
  }

  const handleUpload = () => {
    if (!title.trim() || !file) return
    const newCreation = {
      id: 'fan_' + Date.now(),
      title: title.trim(),
      description: desc.trim(),
      type,
      dataUrl: filePreview,
      fileName: file.name,
      fileSize: file.size,
      author: user?.nickname || '匿名满天星',
      authorId: user?.douyinId || 'anon',
      createdAt: new Date().toISOString(),
      likes: 0,
    }
    const updated = [newCreation, ...creations]
    saveCreations(updated)
    setCreations(updated)
    setTitle(''); setDesc(''); setFile(null); setFilePreview(''); setShowUpload(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-star)', letterSpacing: 1, marginBottom: 8 }}>
          🎨 满天星创作馆
        </h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.95rem', marginBottom: 20 }}>
          粉丝二创作品展示 · 画作 · 翻唱 · 剪辑 · 一切关于萨满的热爱
        </p>

        {user ? (
          <button onClick={() => setShowUpload(!showUpload)} style={{
            padding: '12px 28px', borderRadius: 'var(--radius-full)',
            background: showUpload ? 'var(--color-surface)' : 'linear-gradient(135deg, var(--color-purple), var(--color-purple-glow))',
            border: showUpload ? '1px solid var(--color-border)' : 'none',
            color: showUpload ? 'var(--color-text-dim)' : '#fff',
            cursor: 'pointer', fontSize: '0.95rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}>
            <HiUpload /> {showUpload ? '取消上传' : '上传作品'}
          </button>
        ) : (
          <Link to="/profile" style={{
            padding: '12px 28px', borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, #FF0044, #FF3366)',
            color: '#fff', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600,
            display: 'inline-flex', alignItems: 'center', gap: 8,
          }}>
            登录后上传作品 <HiUpload />
          </Link>
        )}
      </div>

      {/* Upload form */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', marginBottom: 36 }}
          >
            <div style={{
              background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)', padding: 24,
            }}>
              <div style={{ display: 'grid', gap: 14 }}>
                <input value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="作品名称 *" style={inputStyle} />
                <textarea value={desc} onChange={e => setDesc(e.target.value)}
                  placeholder="作品描述 (可选)" rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <select value={type} onChange={e => setType(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
                    <option value="image">🖼️ 图片/画作</option>
                    <option value="video">🎬 视频/剪辑</option>
                    <option value="audio">🎵 音频/翻唱</option>
                  </select>
                  <button onClick={() => fileRef.current?.click()} style={{
                    padding: '10px 20px', borderRadius: 'var(--radius-full)',
                    background: 'var(--color-purple)', color: '#fff', border: 'none',
                    cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <HiUpload /> 选择文件
                  </button>
                  <input ref={fileRef} type="file"
                    accept={type === 'image' ? 'image/*' : type === 'video' ? 'video/*' : 'audio/*'}
                    onChange={handleFileChange} hidden />
                </div>
                {filePreview && (
                  <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000', maxHeight: 240 }}>
                    {type === 'image' ? (
                      <img src={filePreview} alt="preview" style={{ maxWidth: '100%', maxHeight: 240, objectFit: 'contain' }} />
                    ) : type === 'video' ? (
                      <video src={filePreview} controls style={{ maxWidth: '100%', maxHeight: 240 }} />
                    ) : (
                      <audio src={filePreview} controls style={{ width: '100%' }} />
                    )}
                  </div>
                )}
                {file && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                    📎 {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                )}
                <button onClick={handleUpload} style={{
                  padding: '12px 24px', borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))',
                  color: 'var(--color-void)', border: 'none', cursor: 'pointer',
                  fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  <HiUpload /> 发布作品
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Creations grid */}
      {creations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--color-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎨</div>
          <div style={{ fontSize: '1.1rem', marginBottom: 8 }}>还没有二创作品</div>
          <div style={{ fontSize: '0.9rem' }}>成为第一个分享创作的满天星吧！</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {creations.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              style={{
                background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)', overflow: 'hidden',
              }}
            >
              {/* Preview */}
              <div
                onClick={() => setPreviewFull(item)}
                style={{
                  height: 200, background: '#0a0a0f', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden', position: 'relative',
                }}
              >
                {item.type === 'image' ? (
                  <img src={item.dataUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : item.type === 'video' ? (
                  <div style={{ textAlign: 'center', color: '#fff' }}>
                    <HiPlay size={48} style={{ opacity: 0.6 }} />
                    <div style={{ fontSize: '0.82rem', marginTop: 8, opacity: 0.6 }}>点击查看</div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', color: '#fff' }}>
                    <HiMusicNote size={48} style={{ opacity: 0.6 }} />
                    <div style={{ fontSize: '0.82rem', marginTop: 8, opacity: 0.6 }}>点击播放</div>
                  </div>
                )}
                <div style={{
                  position: 'absolute', top: 8, left: 8,
                  padding: '4px 10px', borderRadius: 'var(--radius-full)',
                  background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '0.72rem',
                }}>
                  {item.type === 'image' ? '🖼️ 画作' : item.type === 'video' ? '🎬 视频' : '🎵 音频'}
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: 16 }}>
                <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.95rem', marginBottom: 4 }}>
                  {item.title}
                </div>
                {item.description && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)', marginBottom: 8, lineHeight: 1.4 }}>
                    {item.description}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                    {item.author} · {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                  </div>
                  <button onClick={() => toggleLike(item.id)} style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: liked.includes(item.id) ? 'var(--color-star)' : 'var(--color-muted)',
                    display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem',
                  }}>
                    {liked.includes(item.id) ? <HiHeart /> : <HiOutlineHeart />}
                    {liked.includes(item.id) ? 1 : 0}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Fullscreen preview modal */}
      <AnimatePresence>
        {previewFull && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewFull(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 500,
              background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 24, cursor: 'pointer',
            }}
          >
            <button onClick={(e) => { e.stopPropagation(); setPreviewFull(null) }} style={{
              position: 'absolute', top: 20, right: 20, zIndex: 10,
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)', border: 'none',
              color: '#fff', fontSize: 20, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <HiX size={24} />
            </button>
            <div onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
              {previewFull.type === 'image' ? (
                <img src={previewFull.dataUrl} alt={previewFull.title}
                  style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 'var(--radius-md)' }} />
              ) : previewFull.type === 'video' ? (
                <video src={previewFull.dataUrl} controls autoPlay
                  style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 'var(--radius-md)' }} />
              ) : (
                <div style={{ textAlign: 'center', color: '#fff', padding: 40 }}>
                  <div style={{ fontSize: 64, marginBottom: 16 }}>🎵</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>{previewFull.title}</div>
                  <div style={{ fontSize: '0.9rem', opacity: 0.6, marginBottom: 20 }}>by {previewFull.author}</div>
                  <audio src={previewFull.dataUrl} controls autoPlay style={{ width: '100%', maxWidth: 500 }} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const inputStyle = {
  padding: '10px 14px', borderRadius: 'var(--radius-sm)',
  background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)',
  color: 'var(--color-text)', fontSize: '0.9rem', width: '100%',
}
