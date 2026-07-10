import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import milestones from '../../data/milestones.json'
import { useAdminImage } from '../../hooks/useAdminImage'
import { useAdmin } from '../../context/AdminContext'
import { useSparkle } from '../shared/SparkleEffect'
import { HiPencil, HiTrash, HiSave, HiBan, HiPlus } from 'react-icons/hi'

const inputStyle = {
  padding: '8px 12px', borderRadius: 'var(--radius-sm)',
  background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)',
  color: 'var(--color-text)', fontSize: '0.88rem', width: '100%',
}

export default function AboutPage() {
  const aboutSrc = useAdminImage('/images/about.svg')
  const { isAdmin } = useAdmin()
  const { triggerSparkle, SparkleOverlay } = useSparkle()
  const [events, setEvents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('saman-milestones') || 'null')
      return saved || milestones.events
    } catch { return milestones.events }
  })
  const [editingIdx, setEditingIdx] = useState(null)
  const [form, setForm] = useState({})
  const [showAdd, setShowAdd] = useState(false)

  const saveAll = (list) => {
    setEvents(list)
    localStorage.setItem('saman-milestones', JSON.stringify(list))
  }

  const addEvent = () => saveAll([...events, { date: '', title: '', description: '' }])
  const updateEvent = (idx) => {
    const updated = [...events]
    updated[idx] = { ...updated[idx], ...form }
    saveAll(updated)
    setEditingIdx(null)
  }
  const removeEvent = (idx) => saveAll(events.filter((_, i) => i !== idx))

  const handleClick = (e) => triggerSparkle(e.clientX, e.clientY)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <SparkleOverlay />

      {/* Profile */}
      <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', padding: '32px 0' }}>
        <div style={{
          width: 140, height: 140, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-purple), var(--color-star))',
          margin: '0 auto 24px',
          boxShadow: '0 0 40px rgba(201,169,110,0.25), 0 0 80px rgba(139,92,246,0.15)',
          overflow: 'hidden', position: 'relative',
        }}>
          {/* Rotating glow ring */}
          <div style={{
            position: 'absolute', inset: -4, borderRadius: '50%',
            border: '2px solid transparent',
            borderTopColor: 'rgba(255,215,0,0.5)',
            borderRightColor: 'rgba(139,92,246,0.3)',
            animation: 'spin 3s linear infinite',
          }} />
          <img src={aboutSrc} alt="T.萨满"
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', position: 'relative', zIndex: 1 }}
            onError={(e) => { e.target.style.display = 'none' }} />
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-star)', marginBottom: 8, letterSpacing: 1 }}>
          T.萨满
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--color-purple)', marginBottom: 16 }}>
          听潮阁 · 凌音阁 · 虚拟歌手
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', marginBottom: 32 }}>
          {[
            { label: '粉丝名', value: '满天星' },
            { label: '风格', value: '浪漫疯子' },
            { label: '特长', value: '低音炮 · 吉他弹唱' },
            { label: '所属', value: '听潮阁·凌音阁' },
          ].map(({ label, value }) => (
            <motion.div key={label} whileHover={{ y: -3, borderColor: 'rgba(255,215,0,0.4)' }}
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '14px 22px', textAlign: 'center', minWidth: 120, transition: 'border-color 0.2s' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginBottom: 4 }}>{label}</div>
              <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{value}</div>
            </motion.div>
          ))}
        </div>

        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-dim)', maxWidth: 560, margin: '0 auto', lineHeight: 1.8 }}>
          T.萨满是听潮阁传媒旗下凌音阁的虚拟歌手/主播。以低沉温暖的声音、扎实的唱功和"浪漫疯子"的个性风格，
          收获了大量忠实粉丝「满天星」。从语音厅起步，2026年1月登上央视《开播吧！国潮》舞台。
        </p>
      </motion.section>

      {/* Community Links */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
        {[
          { label: '抖音', url: 'https://www.douyin.com/', color: 'var(--color-douyin)' },
          { label: 'B站', url: 'https://www.bilibili.com/', color: 'var(--color-bilibili)' },
          { label: '微博', url: 'https://weibo.com/', color: 'var(--color-weibo)' },
          { label: '网易云', url: 'https://music.163.com/', color: '#C62F2F' },
        ].map(({ label, url, color }) => (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer"
            onClick={handleClick}
            style={{ padding: '10px 24px', borderRadius: 'var(--radius-full)', background: `${color}18`, border: `1.5px solid ${color}44`, color, textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s' }}>
            {label} ↗
          </a>
        ))}
      </motion.section>

      {/* Milestones */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text)' }}>✨ 成长里程碑</h2>
          {isAdmin && (
            <button onClick={() => { addEvent(); setShowAdd(true) }}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 'var(--radius-full)', background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))', color: 'var(--color-void)', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
              <HiPlus /> 添加里程碑
            </button>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 28, top: 0, bottom: 0, width: 2, background: 'linear-gradient(180deg, var(--color-star), var(--color-purple), var(--color-star))' }} />

          {events.map((evt, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 150, damping: 20 }}
              style={{ display: 'flex', gap: 24, marginBottom: 28, paddingLeft: 16, position: 'relative' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--color-star)', border: '4px solid var(--color-void)', flexShrink: 0, marginTop: 4, zIndex: 1, boxShadow: '0 0 12px rgba(255,215,0,0.5)' }} />

              {editingIdx === i ? (
                <div style={{ flex: 1, background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-star)', padding: 16, display: 'grid', gap: 8 }}>
                  <input value={form.date || evt.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} placeholder="日期 (例: 2024-09-15)" style={inputStyle} />
                  <input value={form.title || evt.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="标题" style={inputStyle} />
                  <textarea value={form.description || evt.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="描述" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => updateEvent(i)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--color-star)', color: 'var(--color-void)', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}><HiSave /> 保存</button>
                    <button onClick={() => setEditingIdx(null)} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.82rem' }}><HiBan /> 取消</button>
                  </div>
                </div>
              ) : (
                <div style={{ flex: 1, background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: 16, position: 'relative' }}>
                  {isAdmin && (
                    <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 4 }}>
                      <button onClick={() => { setEditingIdx(i); setForm({ ...evt }) }}
                        style={{ background: 'none', border: 'none', color: 'var(--color-purple)', cursor: 'pointer', fontSize: 16, padding: 4 }}><HiPencil /></button>
                      <button onClick={() => removeEvent(i)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', fontSize: 16, padding: 4 }}><HiTrash /></button>
                    </div>
                  )}
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-star)', fontWeight: 600, marginBottom: 4 }}>{evt.date}</div>
                  <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1.05rem', marginBottom: 4 }}>{evt.title}</div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-text-dim)', lineHeight: 1.6 }}>{evt.description}</div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.section>

      <div style={{ textAlign: 'center', marginTop: 48, padding: 20, color: 'var(--color-muted)', fontSize: '0.82rem', borderTop: '1px solid var(--color-border)' }}>
        <p>⭐ 星轨 · 为满天星而生 · T.萨满非官方粉丝信息平台</p>
        <p style={{ marginTop: 4 }}>本平台与听潮阁传媒及T.萨满本人无直接关联</p>
      </div>
    </motion.div>
  )
}
