import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiArrowRight, HiClock, HiPencil, HiSave, HiBan } from 'react-icons/hi'
import songsData from '../../data/songs.json'
import { useAdminImage } from '../../hooks/useAdminImage'
import { useAdmin } from '../../context/AdminContext'
import { useSparkle } from '../shared/SparkleEffect'

const defaultContent = {
  heroTitle: 'T.萨满',
  heroSubtitle: '听潮阁 · 凌音阁 · 虚拟歌手',
  heroTags: '✦ 浪漫疯子 ✦ 低音炮 ✦ 全网最暖烟嗓 ✦',
  heroStats: '🌟 满天星 · 27万+  🎵 翻唱 270+ 首  📺 央视舞台',
  aboutText: '从语音厅起步，以低沉温暖的声音和"浪漫疯子"风格收获大批满天星。2026年登陆央视《开播吧！国潮》，完成从直播间到国家级舞台的跨越。',
}

const defaultSchedule = [
  { date: '2026-07-12', day: '周六', time: '20:00', title: '个播 · 唱歌唠嗑', type: 'live' },
  { date: '2026-07-15', day: '周二', time: '19:00', title: '凌音阁排档', type: 'schedule' },
  { date: '2026-07-20', day: '周日', time: '14:00', title: '品牌联动直播', type: 'event' },
]

const STORAGE_HERO = 'saman-hero-content'
const STORAGE_SCHEDULE = 'saman-schedule'

function getHeroContent() {
  try { return { ...defaultContent, ...JSON.parse(localStorage.getItem(STORAGE_HERO) || '{}') } }
  catch { return defaultContent }
}
function getSchedule() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_SCHEDULE) || '[]')
    return s.length > 0 ? s : defaultSchedule
  } catch { return defaultSchedule }
}

// ── Inline Editor ──
function InlineInput({ value, onChange, multiline, style }) {
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <Tag value={value} onChange={e => onChange(e.target.value)}
      style={{
        width: '100%', padding: '6px 10px', borderRadius: 6,
        background: 'var(--color-surface)', border: '1px solid var(--color-star)',
        color: 'var(--color-text)', fontSize: multiline ? '0.88rem' : 'inherit',
        fontFamily: 'inherit', lineHeight: multiline ? 1.6 : 'inherit',
        resize: 'vertical', ...style,
      }}
      rows={multiline ? 3 : undefined}
    />
  )
}

function EditableField({ value, onChange, multiline, label, render }) {
  const [editing, setEditing] = useState(false)
  const [localVal, setLocalVal] = useState(value)
  const { isAdmin } = useAdmin()

  if (!isAdmin) return render ? render(value) : <>{value}</>

  const save = () => {
    onChange(localVal)
    setEditing(false)
  }

  return (
    <span style={{ position: 'relative', display: multiline ? 'block' : 'inline' }}>
      {editing ? (
        <span style={{ display: 'block' }}>
          {label && <div style={{ fontSize: '0.75rem', color: 'var(--color-star)', marginBottom: 4 }}>{label}</div>}
          <InlineInput value={localVal} onChange={setLocalVal} multiline={multiline} />
          <span style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <button onClick={save} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '3px 10px', borderRadius: 12, background: 'var(--color-star)', color: '#000', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}><HiSave size={12} /> 保存</button>
            <button onClick={() => { setEditing(false); setLocalVal(value) }} style={{ padding: '3px 10px', borderRadius: 12, background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.75rem' }}><HiBan size={12} /> 取消</button>
          </span>
        </span>
      ) : (
        <span onClick={() => { setEditing(true); setLocalVal(value) }} style={{ cursor: 'pointer', position: 'relative' }}
          title="点击编辑">
          {render ? render(value) : <>{value}</>}
          <HiPencil style={{ marginLeft: 6, opacity: 0, fontSize: 14, color: 'var(--color-star)', verticalAlign: 'middle', transition: 'opacity 0.2s' }}
            className="editable-icon" />
        </span>
      )}
    </span>
  )
}

// ── Schedule Editor ──
function EditableSchedule() {
  const { isAdmin } = useAdmin()
  const [events, setEvents] = useState(getSchedule)
  const [editingIdx, setEditingIdx] = useState(null)
  const [form, setForm] = useState({})

  const saveAll = (list) => {
    setEvents(list)
    localStorage.setItem(STORAGE_SCHEDULE, JSON.stringify(list))
  }

  const add = () => {
    const n = { date: new Date().toISOString().slice(0, 10), day: '', time: '', title: '新活动', type: 'live' }
    saveAll([...events, n])
    setEditingIdx(events.length)
    setForm(n)
  }

  const update = (i) => {
    const u = [...events]; u[i] = { ...u[i], ...form }
    saveAll(u); setEditingIdx(null)
  }

  const remove = (i) => saveAll(events.filter((_, idx) => idx !== i))

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
      {events.map((evt, i) => (
        <motion.div key={i} whileHover={{ y: -3 }} style={{
          background: 'var(--color-surface)', borderRadius: 'var(--radius-md)',
          border: `1px solid ${editingIdx === i ? 'var(--color-star)' : 'var(--color-border)'}`,
          padding: editingIdx === i ? 14 : 16, position: 'relative',
        }}>
          {editingIdx === i ? (
            <div style={{ display: 'grid', gap: 6 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <input value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} placeholder="日期" style={tinyInput} />
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={tinyInput}>
                  <option value="live">直播</option><option value="schedule">排档</option><option value="event">活动</option>
                </select>
              </div>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="标题" style={tinyInput} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <input value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="时间" style={tinyInput} />
                <input value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value }))} placeholder="星期" style={tinyInput} />
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => update(i)} style={{ ...tinyBtn, background: 'var(--color-star)', color: '#000' }}><HiSave size={12} /> 保存</button>
                <button onClick={() => setEditingIdx(null)} style={tinyBtn}><HiBan size={12} /> 取消</button>
                <button onClick={() => remove(i)} style={{ ...tinyBtn, color: 'var(--color-rose)' }}>删除</button>
              </div>
            </div>
          ) : (
            <div onClick={() => { if (isAdmin) { setEditingIdx(i); setForm({ ...evt }) } }}
              style={{ cursor: isAdmin ? 'pointer' : 'default', display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 8, background: evt.type === 'live' ? 'rgba(224,88,128,0.15)' : 'rgba(139,92,246,0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-star)' }}>{evt.date?.slice(5) || evt.date}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--color-muted)' }}>{evt.day}</span>
              </div>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.95rem' }}>{evt.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>{evt.time}</div>
              </div>
              {isAdmin && <HiPencil style={{ position: 'absolute', top: 4, right: 4, opacity: 0.3, color: 'var(--color-star)', fontSize: 14 }} />}
            </div>
          )}
        </motion.div>
      ))}
      {isAdmin && (
        <motion.button whileHover={{ scale: 1.02 }} onClick={add} style={{
          background: 'transparent', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)',
          color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500,
          display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 100,
        }}>
          + 添加日程
        </motion.button>
      )}
    </div>
  )
}

const tinyInput = {
  padding: '4px 8px', borderRadius: 4, background: 'var(--color-surface-alt)',
  border: '1px solid var(--color-border)', color: 'var(--color-text)', fontSize: '0.8rem', width: '100%',
}
const tinyBtn = {
  display: 'flex', alignItems: 'center', gap: 3, padding: '3px 10px', borderRadius: 12,
  background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)',
  cursor: 'pointer', fontSize: '0.75rem',
}

// ── Main ──
const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }
const itemVariants = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 22 } } }

export default function HomePage() {
  const heroSrc = useAdminImage('/images/hero.svg')
  const { triggerSparkle, SparkleOverlay } = useSparkle()
  const { isAdmin } = useAdmin()
  const [content, setContent] = useState(getHeroContent)
  const [editingCountdown, setEditingCountdown] = useState(false)
  const [cdForm, setCdForm] = useState({})
  const handleClick = (e) => triggerSparkle(e.clientX, e.clientY)

  const scheduleEvents = getSchedule()
  const firstEvent = scheduleEvents[0] || { date: '待定', day: '', time: '', title: '暂无安排' }

  const saveCountdown = () => {
    const updated = [...getSchedule()]
    if (updated.length > 0) {
      updated[0] = { ...updated[0], ...cdForm }
    } else {
      updated.push({ date: '', day: '', time: '', title: '', type: 'live', ...cdForm })
    }
    localStorage.setItem(STORAGE_SCHEDULE, JSON.stringify(updated))
    setEditingCountdown(false)
  }

  const updateContent = (key, val) => {
    const updated = { ...content, [key]: val }
    setContent(updated)
    const saved = { ...JSON.parse(localStorage.getItem(STORAGE_HERO) || '{}'), [key]: val }
    localStorage.setItem(STORAGE_HERO, JSON.stringify(saved))
  }

  const latestSongs = songsData.catalog.filter(s => s.isOriginal).slice(0, 4)

  return (
    <>
    <SparkleOverlay />
    <motion.div variants={containerVariants} initial="hidden" animate="visible"
      style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 60px' }}>

      {/* ── Hero ── */}
      <motion.section variants={itemVariants} style={{ textAlign: 'center', padding: '50px 0 30px' }}>
        <div style={{ width: 200, height: 200, borderRadius: '50%', margin: '0 auto 24px', background: 'linear-gradient(135deg, #1a1a2e 0%, #2d1b69 30%, #c9a96e 70%, #1a1a2e 100%)', padding: 4, boxShadow: '0 0 60px rgba(201,169,110,0.3), 0 0 120px rgba(139,92,246,0.15)', overflow: 'hidden' }}>
          <img src={heroSrc} alt="T.萨满" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }}
            onError={(e) => { e.target.style.display = 'none' }} />
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 800, background: 'linear-gradient(135deg, var(--color-star), #e8a840, var(--color-purple-glow))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8, letterSpacing: 2 }}>
          <EditableField value={content.heroTitle} onChange={v => updateContent('heroTitle', v)} />
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-dim)', marginBottom: 4 }}>
          <EditableField value={content.heroSubtitle} onChange={v => updateContent('heroSubtitle', v)} />
        </p>
        <p style={{ fontSize: '0.9rem', color: 'var(--color-muted)', marginBottom: 8 }}>
          <EditableField value={content.heroTags} onChange={v => updateContent('heroTags', v)} />
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 28, fontSize: '0.85rem', color: 'var(--color-star)' }}>
          <EditableField value={content.heroStats} onChange={v => updateContent('heroStats', v)} />
        </div>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/radio" className="btn-star" onClick={handleClick}
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '1rem', padding: '12px 28px' }}>
            🎵 进入满星电台 <HiArrowRight />
          </Link>
          <Link to="/feed" className="btn-outline" onClick={handleClick}
            style={{ textDecoration: 'none', fontSize: '1rem', padding: '12px 28px' }}>
            查看最新动态
          </Link>
        </div>
      </motion.section>

      {/* ── About blurb ── */}
      <motion.div variants={itemVariants} style={{
        maxWidth: 700, margin: '0 auto 36px', textAlign: 'center',
        fontSize: '0.95rem', color: 'var(--color-text-dim)', lineHeight: 1.8,
      }}>
        <EditableField value={content.aboutText} onChange={v => updateContent('aboutText', v)} multiline />
      </motion.div>

      {/* ── Stats ── */}
      <motion.div variants={itemVariants} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 40 }}>
        {[
          { icon: '🎵', value: '278', label: '收录歌曲' },
          { icon: '🎤', value: '8', label: '原创单曲' },
          { icon: '📺', value: '央视', label: '国潮舞台' },
          { icon: '🌟', value: '27万+', label: '满天星' },
          { icon: '🔥', value: '70万', label: '个人演出观看' },
        ].map(({ icon, value, label }) => (
          <div key={label} style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '16px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>{icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--color-star)' }}>{value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>{label}</div>
          </div>
        ))}
      </motion.div>

      {/* ── Live Countdown (admin editable) ── */}
      <motion.div variants={itemVariants} style={{
        background: 'linear-gradient(135deg, rgba(26,26,46,0.9), rgba(45,27,105,0.2))',
        borderRadius: 'var(--radius-lg)', border: '1px solid rgba(201,169,110,0.2)',
        padding: 28, marginBottom: 40, textAlign: 'center', position: 'relative',
      }}>
        {isAdmin && !editingCountdown && (
          <button onClick={() => { setEditingCountdown(true); setCdForm({ ...firstEvent }) }}
            style={{ position: 'absolute', top: 10, right: 14, background: 'none', border: 'none', color: 'var(--color-star)', cursor: 'pointer', opacity: 0.5, fontSize: 16 }}
            title="编辑直播时间"><HiPencil /></button>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
          <HiClock size={22} style={{ color: 'var(--color-star)' }} />
          <span style={{ fontWeight: 600, color: 'var(--color-star)', fontSize: '1.05rem' }}>
            <EditableField value={content.nextLiveTitle || '下一场直播'} onChange={v => updateContent('nextLiveTitle', v)} />
          </span>
        </div>

        {editingCountdown ? (
          <div style={{ display: 'grid', gap: 8, maxWidth: 400, margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              <input type="date" value={cdForm.date || ''} onChange={e => setCdForm(f => ({ ...f, date: e.target.value }))}
                style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-star)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
              <input value={cdForm.time || ''} onChange={e => setCdForm(f => ({ ...f, time: e.target.value }))}
                placeholder="时间" style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-star)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
              <input value={cdForm.day || ''} onChange={e => setCdForm(f => ({ ...f, day: e.target.value }))}
                placeholder="星期" style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-star)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
            </div>
            <input value={cdForm.title || ''} onChange={e => setCdForm(f => ({ ...f, title: e.target.value }))}
              placeholder="活动标题" style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--color-surface)', border: '1px solid var(--color-star)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
              <button onClick={saveCountdown} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 16px', borderRadius: 14, background: 'var(--color-star)', color: '#000', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}><HiSave size={14} /> 保存</button>
              <button onClick={() => setEditingCountdown(false)} style={{ padding: '6px 16px', borderRadius: 14, background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.82rem' }}>取消</button>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: 4 }}>
            {firstEvent.date?.slice(5) || '待定'} {firstEvent.day || ''} {firstEvent.time || ''} · {firstEvent.title || '暂无安排'}
          </div>
        )}

        <div style={{ fontSize: '1rem', color: 'var(--color-purple-glow)', fontWeight: 600, marginBottom: 4 }}>
          <EditableField value={content.countdownText || '距离开播还有 1 天 3 小时'} onChange={v => updateContent('countdownText', v)} />
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
          <EditableField value={content.liveHint || '关注抖音 @T.萨满.sm 不错过每一场直播'} onChange={v => updateContent('liveHint', v)} />
        </div>
      </motion.div>

      {/* ── Quick Links ── */}
      <motion.div variants={itemVariants} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 40 }}>
        {[
          { to: '/radio', icon: '🎵', title: '满星电台', desc: '278首歌曲在线听' },
          { to: '/feed', icon: '📡', title: '最新动态', desc: '三平台内容聚合' },
          { to: '/schedule', icon: '📅', title: '直播日程', desc: '不错过每一场' },
          { to: '/about', icon: '✨', title: '关于萨满', desc: '成长里程碑' },
        ].map(({ to, icon, title, desc }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <motion.div whileHover={{ y: -4, borderColor: 'var(--color-star)' }} style={{
              background: 'var(--color-surface)', borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)', padding: 20, textAlign: 'center', transition: 'border-color 0.2s',
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontWeight: 700, color: 'var(--color-text)', marginBottom: 4 }}>{title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>{desc}</div>
            </motion.div>
          </Link>
        ))}
      </motion.div>

      {/* ── Schedule ── */}
      <motion.section variants={itemVariants} style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text)' }}>📅 近期日程</h2>
          <Link to="/schedule" style={{ fontSize: '0.9rem', color: 'var(--color-purple)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            完整日程 <HiArrowRight />
          </Link>
        </div>
        <EditableSchedule />
      </motion.section>

      {/* ── Featured Works ── */}
      <motion.section variants={itemVariants} style={{ marginBottom: 60 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-text)' }}>🎵 代表作品</h2>
          <Link to="/radio" style={{ fontSize: '0.9rem', color: 'var(--color-purple)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            全部曲库 <HiArrowRight />
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {latestSongs.map((song) => (
            <Link key={song.id} to="/radio" style={{ textDecoration: 'none' }}>
              <motion.div whileHover={{ y: -4 }} style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: 24, textAlign: 'center' }}>
                <span style={{ fontSize: 36, display: 'block', marginBottom: 10 }}>🟡</span>
                <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1rem', marginBottom: 4 }}>{song.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>{song.releaseDate} · 原创单曲</div>
                {song.tags && <div style={{ marginTop: 8, display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {song.tags.slice(0, 2).map(t => <span key={t} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 12, background: 'rgba(255,215,0,0.1)', color: 'var(--color-star)' }}>{t}</span>)}
                </div>}
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* CSS for hover edit icon */}
      <style>{`
        .editable-icon { opacity: 0; }
        *:hover > .editable-icon { opacity: 0.6 !important; }
      `}</style>
    </motion.div>
    </>
  )
}
