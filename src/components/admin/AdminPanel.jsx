import { useState, useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAdmin } from '../../context/AdminContext'
import songsData from '../../data/songs.json'
import {
  HiPhotograph, HiMusicNote, HiCalendar, HiUpload, HiTrash, HiX,
  HiCheck, HiLockClosed, HiPencil, HiSave, HiBan, HiFilm,
} from 'react-icons/hi'
import { adminImageUploaded } from '../../hooks/useAdminImage'
import { compressImage, safeSetItem, getStorageRemaining } from '../../hooks/useImageStorage'

const inputStyle = {
  padding: '8px 12px', borderRadius: 'var(--radius-sm)',
  background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)',
  color: 'var(--color-text)', fontSize: '0.88rem', width: '100%',
}
const btnPrimary = {
  padding: '10px 22px', borderRadius: 'var(--radius-full)',
  background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))',
  color: 'var(--color-void)', border: 'none', cursor: 'pointer',
  fontSize: '0.9rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6,
}

// ── Image Uploader ──
function ImageUploader({ label, storageKey, currentSrc }) {
  const fileRef = useRef(null)
  const [preview, setPreview] = useState(() => localStorage.getItem(storageKey) || currentSrc)

  const [imgStatus, setImgStatus] = useState('')
  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImgStatus('压缩中...')
    try {
      const compressed = await compressImage(file, 400)
      setPreview(compressed)
      setImgStatus('保存中...')
      const result = safeSetItem(storageKey, compressed)
      if (result.ok) {
        adminImageUploaded(storageKey, compressed)
        setImgStatus('✅ 已保存')
        setTimeout(() => setImgStatus(''), 2000)
      } else {
        setImgStatus('❌ ' + result.error)
      }
    } catch (err) {
      setImgStatus('❌ 上传失败')
    }
  }

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ fontWeight: 600, color: 'var(--color-text)', display: 'block', marginBottom: 8 }}>{label}</label>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ width: 100, height: 100, borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', overflow: 'hidden', flexShrink: 0 }}>
          {preview ? <img src={preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-muted)', fontSize: 28 }}>📷</div>}
        </div>
        <div>
          <button onClick={() => fileRef.current?.click()} style={btnPrimary}><HiUpload /> 上传图片</button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} hidden />
          <div style={{ marginTop: 6, fontSize: '0.75rem', color: imgStatus.includes('✅') ? 'var(--color-success)' : imgStatus.includes('❌') ? 'var(--color-rose)' : 'var(--color-muted)' }}>
            {imgStatus || 'PNG/JPG/WebP，自动压缩至400px，即时生效'}
          </div>
          <div style={{ marginTop: 2, fontSize: '0.7rem', color: 'var(--color-muted)' }}>
            剩余存储空间: ~{getStorageRemaining()}KB
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Song Manager ──
function SongManager() {
  const [edits, setEdits] = useState(() => { try { return JSON.parse(localStorage.getItem('saman-song-edits') || '{}') } catch { return {} } })
  const [customSongs, setCustomSongs] = useState(() => { try { return JSON.parse(localStorage.getItem('saman-custom-songs') || '[]') } catch { return [] } })
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({})
  const [showAdd, setShowAdd] = useState(false)
  const [newSong, setNewSong] = useState({ title: '', embedType: 'file', embedId: '', category: 'pop', isOriginal: false })
  const fileInputRef = useRef(null)
  const editFileInputRef = useRef(null)
  const [uploadFile, setUploadFile] = useState(null)
  const [uploadFileData, setUploadFileData] = useState('')
  const [uploading, setUploading] = useState(false)
  const [editUploadFile, setEditUploadFile] = useState(null)
  const [editUploadFileData, setEditUploadFileData] = useState('')
  const [editUploading, setEditUploading] = useState(false)

  const allSongs = useMemo(() => {
    const merged = [...customSongs, ...songsData.catalog]
    return merged.map(s => ({ ...s, ...(edits[s.id] || {}) }))
  }, [customSongs, edits])

  const saveEdit = (id) => {
    // If edit form has a file upload, use that data
    let embedId = form.embedId
    let embedType = form.embedType
    if (editUploadFileData && form.embedType === 'file') {
      embedId = editUploadFileData
      embedType = editUploadFile?.type?.startsWith('video') ? 'video-file' : 'audio-file'
    }
    const updated = { ...edits, [id]: { ...edits[id], ...form, embedId, embedType } }
    setEdits(updated)
    const result = safeSetItem('saman-song-edits', JSON.stringify(updated))
    if (!result.ok) { alert('保存失败: ' + result.error); return }
    window.dispatchEvent(new Event('saman-songs-updated'))
    setEditingId(null)
    setEditUploadFile(null)
    setEditUploadFileData('')
  }

  const startEdit = (song) => {
    setEditingId(song.id)
    setForm({ title: song.title, embedType: song.embed?.type || 'bilibili', embedId: song.embed?.id || '', category: song.category, isOriginal: song.isOriginal || false, description: song.description || '', cover: song.cover || '' })
    setEditUploadFile(null)
    setEditUploadFileData('')
  }

  const handleEditFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setEditUploadFile(file); setEditUploading(true)
    const reader = new FileReader()
    reader.onload = () => { setEditUploadFileData(reader.result); setEditUploading(false) }
    reader.readAsDataURL(file)
  }

  const deleteCustom = (id) => {
    const updated = customSongs.filter(s => s.id !== id)
    setCustomSongs(updated)
    localStorage.setItem('saman-custom-songs', JSON.stringify(updated)); window.dispatchEvent(new Event('saman-songs-updated'))
  }

  const addSong = () => {
    if (!newSong.title.trim()) return
    const embed = newSong.embedType === 'file' && uploadFileData
      ? { type: uploadFile?.type?.startsWith('video') ? 'video-file' : 'audio-file', id: uploadFileData, fileName: uploadFile?.name }
      : { type: newSong.embedType, id: newSong.embedId }
    const song = { id: 'custom_' + Date.now(), title: newSong.title.trim(), category: newSong.category, duration: 240, releaseDate: new Date().toISOString().slice(0, 10), embed, tags: [newSong.isOriginal ? '原创' : '翻唱', '萨满版'], isOriginal: newSong.isOriginal, description: '', isCustom: true }
    const updated = [song, ...customSongs]
    setCustomSongs(updated)
    localStorage.setItem('saman-custom-songs', JSON.stringify(updated)); window.dispatchEvent(new Event('saman-songs-updated'))
    setNewSong({ title: '', embedType: 'file', embedId: '', category: 'pop', isOriginal: false })
    setUploadFile(null); setUploadFileData(''); setShowAdd(false)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      alert('文件大小不能超过10MB')
      return
    }
    setUploadFile(file); setUploading(true)
    const reader = new FileReader()
    reader.onload = () => { setUploadFileData(reader.result); setUploading(false) }
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>曲库管理 ({allSongs.length} 首)</h3>
        <button onClick={() => setShowAdd(!showAdd)} style={{ ...btnPrimary, background: showAdd ? 'var(--color-surface)' : undefined, color: showAdd ? 'var(--color-text-dim)' : undefined }}>
          <HiMusicNote /> {showAdd ? '取消' : '添加歌曲'}
        </button>
      </div>

      {showAdd && (
        <div style={{ background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 20, display: 'grid', gap: 10 }}>
          <h4 style={{ color: 'var(--color-star)', margin: 0 }}>添加新歌曲</h4>
          <input value={newSong.title} onChange={e => setNewSong(p => ({ ...p, title: e.target.value }))} placeholder="歌曲名称 *" style={inputStyle} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <select value={newSong.embedType} onChange={e => setNewSong(p => ({ ...p, embedType: e.target.value }))} style={inputStyle}>
              <option value="file">📁 上传音视频文件</option>
              <option value="bilibili">B站视频</option>
              <option value="netease">网易云音乐</option>
              <option value="qq">QQ音乐</option>
              <option value="douyin">抖音</option>
            </select>
            <select value={newSong.category} onChange={e => setNewSong(p => ({ ...p, category: e.target.value }))} style={inputStyle}>
              <option value="pop">流行抒情</option><option value="rock">烟嗓摇滚</option><option value="guofeng">国风古韵</option>
              <option value="sweet">甜歌轻快</option><option value="folk">民谣走心</option><option value="collab">合唱合作</option>
              <option value="live">直播名场面</option><option value="original">原创单曲</option>
            </select>
          </div>
          {newSong.embedType === 'file' ? (
            <div>
              <button onClick={() => fileInputRef.current?.click()} style={{ ...btnPrimary, background: 'var(--color-purple)', fontSize: '0.85rem' }}>
                <HiFilm /> {uploadFile ? '重新选择' : '选择音频/视频文件'}
              </button>
              <input ref={fileInputRef} type="file" accept="audio/*,video/*" onChange={handleFileSelect} hidden />
              {uploadFile && <div style={{ marginTop: 8, fontSize: '0.82rem', color: uploading ? 'var(--color-muted)' : 'var(--color-success)' }}>{uploading ? '⏳ 读取文件中...' : `✅ ${uploadFile.name} (${(uploadFile.size / 1024 / 1024).toFixed(1)}MB)`}</div>}
            </div>
          ) : (
            <input value={newSong.embedId} onChange={e => setNewSong(p => ({ ...p, embedId: e.target.value }))}
              placeholder={`${newSong.embedType === 'bilibili' ? 'B站 BV号' : newSong.embedType === 'netease' ? '网易云歌曲ID' : '音源ID'}`} style={inputStyle} />
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text)', fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={newSong.isOriginal} onChange={e => setNewSong(p => ({ ...p, isOriginal: e.target.checked }))} /> 标记为原创单曲
          </label>
          <button onClick={addSong} style={btnPrimary}><HiUpload /> 添加到曲库</button>
        </div>
      )}

      <div style={{ maxHeight: 500, overflowY: 'auto' }}>
        {allSongs.map((song) => (
          <div key={song.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: editingId === song.id ? 12 : '8px 10px', marginBottom: 6, background: editingId === song.id ? 'var(--color-surface-alt)' : 'transparent', borderRadius: 'var(--radius-sm)', border: editingId === song.id ? '1px solid var(--color-star)' : '1px solid transparent' }}>
            {editingId === song.id ? (
              <div style={{ flex: 1, display: 'grid', gap: 8 }}>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="歌曲名" style={inputStyle} />
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 8 }}>
                  <select value={form.embedType} onChange={e => setForm(f => ({ ...f, embedType: e.target.value }))} style={{ ...inputStyle, width: 120 }}>
                    <option value="bilibili">B站</option><option value="netease">网易云</option>
                    <option value="qq">QQ音乐</option><option value="douyin">抖音</option>
                    <option value="file">上传文件</option>
                  </select>
                  {form.embedType === 'file' ? (
                    <div>
                      <button onClick={() => editFileInputRef.current?.click()} style={{ ...btnPrimary, background: 'var(--color-purple)', fontSize: '0.82rem', padding: '8px 18px' }}>
                        <HiFilm /> {editUploadFile ? '重新选择文件' : '选择音频/视频文件'}
                      </button>
                      <input ref={editFileInputRef} type="file" accept="audio/*,video/*" onChange={handleEditFileSelect} hidden />
                      {editUploadFile && <div style={{ marginTop: 6, fontSize: '0.8rem', color: editUploading ? 'var(--color-muted)' : 'var(--color-success)' }}>{editUploading ? '⏳ 读取中...' : `✅ ${editUploadFile.name} (${(editUploadFile.size / 1024 / 1024).toFixed(1)}MB)`}</div>}
                    </div>
                  ) : (
                    <input value={form.embedId} onChange={e => setForm(f => ({ ...f, embedId: e.target.value }))} placeholder="音源ID/BV号" style={inputStyle} />
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
                    <option value="original">原创单曲</option><option value="pop">流行抒情</option><option value="rock">烟嗓摇滚</option>
                    <option value="guofeng">国风古韵</option><option value="sweet">甜歌轻快</option><option value="folk">民谣走心</option>
                    <option value="collab">合唱合作</option><option value="live">直播名场面</option>
                  </select>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text)', fontSize: '0.85rem' }}>
                    <input type="checkbox" checked={form.isOriginal} onChange={e => setForm(f => ({ ...f, isOriginal: e.target.checked }))} /> 原创
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input value={form.cover || ''} onChange={e => setForm(f => ({ ...f, cover: e.target.value }))} placeholder="封面图片URL" style={{ ...inputStyle, flex: 1 }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>或</span>
                  <label style={{ padding: '6px 12px', borderRadius: 6, background: 'var(--color-purple)', color: '#fff', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <HiUpload size={14} /> 上传
                    <input type="file" accept="image/*" onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const compressed = await compressImage(file, 300)
                      setForm(f => ({ ...f, cover: compressed }))
                    }} hidden />
                  </label>
                </div>
                {form.cover && form.cover.startsWith('data:') && (
                  <div style={{ width: 60, height: 60, borderRadius: 6, background: `url(${form.cover}) center/cover`, border: '1px solid var(--color-border)' }} />
                )}
                <input value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="描述（可选）" style={inputStyle} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => saveEdit(song.id)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--color-star)', color: 'var(--color-void)', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}><HiSave /> 保存</button>
                  <button onClick={() => setEditingId(null)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.85rem' }}><HiBan /> 取消</button>
                </div>
              </div>
            ) : (
              <>
                <span style={{ width: 20, fontSize: 14, textAlign: 'center', flexShrink: 0, color: 'var(--color-muted)' }}>{song.isOriginal ? '🟡' : song.isCustom ? '➕' : '🎵'}</span>
                <span style={{ flex: 1, fontWeight: 500, color: 'var(--color-text)', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}{edits[song.id] && <span style={{ marginLeft: 6, fontSize: '0.7rem', color: 'var(--color-star)' }}>(已修改)</span>}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--color-muted)', width: 55, textAlign: 'right', flexShrink: 0 }}>{song.embed?.type === 'video-file' ? '📹视频' : song.embed?.type === 'audio-file' ? '🎵音频' : song.embed?.type === 'bilibili' ? 'B站' : song.embed?.type === 'netease' ? '网易云' : song.embed?.type || '-'}</span>
                <button onClick={() => startEdit(song)} title="编辑" style={{ background: 'none', border: 'none', color: 'var(--color-purple)', cursor: 'pointer', fontSize: 18, padding: 4, flexShrink: 0 }}><HiPencil /></button>
                {song.isCustom && <button onClick={() => deleteCustom(song.id)} title="删除" style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', fontSize: 18, padding: 4, flexShrink: 0 }}><HiTrash /></button>}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Schedule Editor ──
function ScheduleEditor() {
  const [events, setEvents] = useState(() => { try { return JSON.parse(localStorage.getItem('saman-schedule') || '[]') } catch { return [] } })
  const [editingIdx, setEditingIdx] = useState(null)
  const [form, setForm] = useState({})
  const saveAll = (list) => { setEvents(list); localStorage.setItem('saman-schedule', JSON.stringify(list)) }
  const addEvent = () => saveAll([{ date: '2026-07-', day: '', time: '20:00', title: '新活动', type: 'live', description: '' }, ...events])
  const updateEvent = (idx) => { const u = [...events]; u[idx] = { ...u[idx], ...form }; saveAll(u); setEditingIdx(null) }
  const removeEvent = (idx) => saveAll(events.filter((_, i) => i !== idx))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>行程管理 ({events.length} 条)</h3>
        <button onClick={addEvent} style={btnPrimary}><HiCalendar /> 添加行程</button>
      </div>
      {events.map((evt, idx) => (
        <div key={idx} style={{ padding: editingIdx === idx ? 16 : '10px 14px', marginBottom: 8, background: editingIdx === idx ? 'var(--color-surface-alt)' : 'var(--color-surface)', borderRadius: 'var(--radius-sm)', border: editingIdx === idx ? '1px solid var(--color-star)' : '1px solid var(--color-border)' }}>
          {editingIdx === idx ? (
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 8 }}>
                <input type="date" value={form.date || evt.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle} />
                <select value={form.type || evt.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={{ ...inputStyle, width: 100 }}><option value="live">🔴 直播</option><option value="schedule">📋 排档</option><option value="event">🎪 活动</option></select>
                <input value={form.time || evt.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="时间" style={inputStyle} />
              </div>
              <input value={form.title || evt.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="标题" style={inputStyle} />
              <input value={form.description || evt.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="描述" style={inputStyle} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => updateEvent(idx)} style={{ ...btnPrimary, fontSize: '0.82rem', padding: '6px 16px' }}><HiSave /> 保存</button>
                <button onClick={() => setEditingIdx(null)} style={{ padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.82rem' }}>取消</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ padding: '2px 8px', borderRadius: 'var(--radius-full)', background: evt.type === 'live' ? 'rgba(224,88,128,0.2)' : 'rgba(139,92,246,0.2)', color: evt.type === 'live' ? 'var(--color-rose)' : 'var(--color-purple)', fontSize: '0.72rem', fontWeight: 600, flexShrink: 0 }}>{evt.type === 'live' ? '直播' : evt.type === 'event' ? '活动' : '排档'}</span>
              <span style={{ flex: 1, color: 'var(--color-text)', fontSize: '0.9rem', fontWeight: 500 }}>{evt.date} {evt.time} — {evt.title}</span>
              <button onClick={() => { setEditingIdx(idx); setForm({ ...evt }) }} style={{ background: 'none', border: 'none', color: 'var(--color-purple)', cursor: 'pointer', fontSize: 16, padding: 4 }}><HiPencil /></button>
              <button onClick={() => removeEvent(idx)} style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', fontSize: 16, padding: 4 }}><HiTrash /></button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Main Admin Panel ──
export default function AdminPanel() {
  const { isAdmin, login, logout } = useAdmin()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('songs')

  const handleLogin = () => {
    if (login(password)) { setError(''); setPassword('') } else setError('密码错误')
  }

  if (!isAdmin) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 400, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}><HiLockClosed style={{ color: 'var(--color-star)' }} /></div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 8 }}>管理员登录</h1>
        <p style={{ color: 'var(--color-muted)', marginBottom: 24, fontSize: '0.9rem' }}>默认密码: saman2026</p>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} placeholder="请输入密码" style={{ ...inputStyle, marginBottom: 12, textAlign: 'center', fontSize: '1rem' }} />
        <button onClick={handleLogin} style={{ ...btnPrimary, width: '100%', marginBottom: 8, justifyContent: 'center' }}>登录管理后台</button>
        {error && <div style={{ color: 'var(--color-rose)', fontSize: '0.85rem' }}>{error}</div>}
      </motion.div>
    )
  }

  const tabs = [
    { key: 'songs', icon: <HiMusicNote />, label: '曲库管理' },
    { key: 'images', icon: <HiPhotograph />, label: '网站图片' },
    { key: 'schedule', icon: <HiCalendar />, label: '行程管理' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-star)', letterSpacing: 1 }}>⚙️ 管理后台</h1>
        <button onClick={logout} style={{ padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.85rem' }}>退出</button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {tabs.map(({ key, icon, label }) => (
          <button key={key} onClick={() => setTab(key)} style={{ padding: '10px 20px', borderRadius: 'var(--radius-full)', background: tab === key ? 'rgba(255,215,0,0.1)' : 'var(--color-surface)', border: tab === key ? '1.5px solid var(--color-star)' : '1px solid var(--color-border)', color: tab === key ? 'var(--color-star)' : 'var(--color-text-dim)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>{icon} {label}</button>
        ))}
      </div>
      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', padding: 24 }}>
        {tab === 'songs' && <SongManager />}
        {tab === 'images' && (
          <div>
            <h3 style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: 20 }}>网站图片管理</h3>
            <ImageUploader label="导航栏头像" storageKey="saman-avatar" currentSrc="/images/avatar.svg" />
            <ImageUploader label="首页 Hero 主图" storageKey="saman-hero" currentSrc="/images/hero.svg" />
            <ImageUploader label="关于页立绘" storageKey="saman-about" currentSrc="/images/about.svg" />
          </div>
        )}
        {tab === 'schedule' && <ScheduleEditor />}
      </div>
    </motion.div>
  )
}
