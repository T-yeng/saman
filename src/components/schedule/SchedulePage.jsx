import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiPencil, HiTrash, HiSave, HiBan, HiPlus, HiChevronLeft, HiChevronRight, HiX } from 'react-icons/hi'
import { useAdmin } from '../../context/AdminContext'

const defaultEvents = [
  { date: '2026-07-12', day: '周六', time: '20:00', title: '个播 · 唱歌唠嗑', type: 'live', description: '抖音直播间见' },
  { date: '2026-07-15', day: '周二', time: '19:00', title: '凌音阁排档', type: 'schedule', description: '与其他凌音歌手连麦互动' },
  { date: '2026-07-20', day: '周日', time: '14:00', title: '品牌联动直播', type: 'event', description: '特别活动' },
  { date: '2026-07-25', day: '周五', time: '21:00', title: '深夜电台 · 呼吸麦专场', type: 'live', description: '满天星最爱的呼吸麦时间' },
]

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const inStyle = { padding: '6px 10px', borderRadius: 4, background: 'var(--color-surface-alt)', border: '1px solid var(--color-border)', color: 'var(--color-text)', fontSize: '0.82rem', width: '100%' }
const actBtn = { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 12px', borderRadius: 14, border: 'none', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }

function getEvents() {
  try { const s = JSON.parse(localStorage.getItem('saman-schedule') || '[]'); return s.length > 0 ? s : defaultEvents }
  catch { return defaultEvents }
}

export default function SchedulePage() {
  const { isAdmin } = useAdmin()
  const [events, setEvents] = useState(getEvents)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({})
  const [selectedDate, setSelectedDate] = useState(null)
  const [viewYear, setViewYear] = useState(2026)
  const [viewMonth, setViewMonth] = useState(7)

  const saveEvents = useCallback((list) => {
    setEvents(list)
    localStorage.setItem('saman-schedule', JSON.stringify(list))
  }, [])

  // Parse event dates for calendar
  const eventDates = useMemo(() => {
    const map = {}
    events.forEach(e => {
      const d = e.date // '2026-07-12'
      if (d && d.match(/^\d{4}-\d{2}-\d{2}$/)) map[d] = (map[d] || 0) + 1
      else {
        // Try to parse '07/12' format
        const parts = d?.split('/')
        if (parts?.length >= 2) {
          const full = `2026-${parts[0]}-${parts[1]}`
          map[full] = (map[full] || 0) + 1
        }
      }
    })
    return map
  }, [events])

  // Normalize event date to YYYY-MM-DD for comparison
  const normDate = (d) => {
    if (!d) return ''
    if (d.match(/^\d{4}-\d{2}-\d{2}$/)) return d
    const parts = d.split('/')
    if (parts.length >= 2) return `2026-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`
    return d
  }

  // Events for selected date
  const selectedEvents = useMemo(() => {
    if (!selectedDate) return events
    return events.filter(e => normDate(e.date) === selectedDate)
  }, [events, selectedDate])

  // Calendar computation
  const calendar = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth - 1, 1)
    const lastDay = new Date(viewYear, viewMonth, 0)
    const startDow = firstDay.getDay()
    const daysInMonth = lastDay.getDate()
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    const cells = []
    // Empty cells before first day
    for (let i = 0; i < startDow; i++) cells.push({ day: null, key: `empty-${i}` })
    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      cells.push({ day: d, dateStr, isToday: dateStr === todayStr, eventCount: eventDates[dateStr] || 0 })
    }
    return { cells, monthLabel: `${viewYear} 年 ${viewMonth} 月` }
  }, [viewYear, viewMonth, eventDates])

  // Admin event editing
  const addEvent = () => {
    // Use selected date if available, otherwise today
    const targetDate = selectedDate || `${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(new Date().getDate()).padStart(2,'0')}`
    const d = new Date(targetDate)
    const n = { date: targetDate, day: WEEKDAYS[d.getDay()], time: '', title: '新活动', type: 'live', description: '' }
    const updated = [...events, n]
    saveEvents(updated)
    setEditingId(updated.length - 1)
    setForm(n)
  }

  const startEdit = (idx) => {
    setEditingId(idx)
    setForm({ ...events[idx] })
  }

  const saveEdit = () => {
    const updated = [...events]
    updated[editingId] = { ...updated[editingId], ...form }
    saveEvents(updated)
    setEditingId(null)
  }

  const cancelEdit = () => setEditingId(null)

  const removeEvent = (idx) => {
    saveEvents(events.filter((_, i) => i !== idx))
    if (editingId === idx) setEditingId(null)
  }

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-text)', textAlign: 'center', marginBottom: 8, letterSpacing: 1 }}>📅 直播日程</h1>
      <p style={{ textAlign: 'center', color: 'var(--color-muted)', marginBottom: 32, fontSize: '0.9rem' }}>
        关注抖音 @T.萨满.sm · {selectedDate ? `筛选: ${selectedDate}` : '显示全部活动'}
        {selectedDate && <button onClick={() => setSelectedDate(null)} style={{ marginLeft: 8, background: 'none', border: 'none', color: 'var(--color-purple)', cursor: 'pointer', fontSize: '0.85rem' }}><HiX size={14} style={{ verticalAlign: 'middle' }} /> 清除筛选</button>}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* ── Calendar ── */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', padding: 24 }}>
          {/* Month nav */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <button onClick={prevMonth} style={{ background: 'none', border: 'none', color: 'var(--color-star)', cursor: 'pointer', fontSize: 22, padding: 4, display: 'flex' }}><HiChevronLeft /></button>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-star)' }}>{calendar.monthLabel}</span>
            <button onClick={nextMonth} style={{ background: 'none', border: 'none', color: 'var(--color-star)', cursor: 'pointer', fontSize: 22, padding: 4, display: 'flex' }}><HiChevronRight /></button>
          </div>

          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center', marginBottom: 8 }}>
            {WEEKDAYS.map(d => <div key={d} style={{ fontSize: '0.78rem', color: 'var(--color-muted)', padding: '6px 0', fontWeight: 600 }}>{d}</div>)}
          </div>

          {/* Day grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center' }}>
            {calendar.cells.map((cell, i) => (
              <div key={cell.key || cell.dateStr}
                onClick={() => cell.day && setSelectedDate(selectedDate === cell.dateStr ? null : cell.dateStr)}
                style={{
                  padding: '8px 2px', borderRadius: 8, minHeight: 40,
                  cursor: cell.day ? 'pointer' : 'default',
                  background: selectedDate === cell.dateStr ? 'rgba(255,215,0,0.18)' : cell.isToday ? 'rgba(139,92,246,0.08)' : 'transparent',
                  border: selectedDate === cell.dateStr ? '2px solid var(--color-star)' : cell.isToday ? '1.5px solid rgba(139,92,246,0.4)' : '1px solid transparent',
                  boxShadow: selectedDate === cell.dateStr ? '0 0 12px rgba(255,215,0,0.2)' : cell.isToday ? '0 0 8px rgba(139,92,246,0.1)' : 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (cell.day && selectedDate !== cell.dateStr && !cell.isToday) e.currentTarget.style.background = 'rgba(255,215,0,0.06)' }}
                onMouseLeave={e => { if (cell.day && selectedDate !== cell.dateStr) e.currentTarget.style.background = cell.isToday ? 'rgba(139,92,246,0.08)' : 'transparent' }}
              >
                {cell.day && (
                  <>
                    <div style={{
                      fontSize: '0.85rem',
                      fontWeight: selectedDate === cell.dateStr || cell.isToday ? 700 : 400,
                      color: selectedDate === cell.dateStr ? 'var(--color-star)' : cell.isToday ? 'var(--color-purple-glow)' : 'var(--color-text-dim)',
                    }}>{cell.day}</div>
                    {cell.eventCount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 2, marginTop: 2 }}>
                        {Array.from({ length: Math.min(cell.eventCount, 3) }, (_, j) => (
                          <div key={j} style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-star)' }} />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 16, justifyContent: 'center', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
            <span>● = 有活动</span>
            <span>点击日期筛选</span>
          </div>
        </motion.div>

        {/* ── Events List ── */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text)', margin: 0 }}>
              {selectedDate ? `${selectedDate} 活动` : '全部活动'} ({selectedEvents.length})
            </h3>
            {isAdmin && (
              <button onClick={addEvent} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 15px', borderRadius: 20, background: 'linear-gradient(135deg, var(--color-star), var(--color-star-glow))', color: '#000', border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
                <HiPlus size={15} /> 添加活动
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {selectedEvents.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: 40, color: 'var(--color-muted)' }}>
                该日暂无活动
              </motion.div>
            ) : (
              selectedEvents.map((evt, displayIdx) => {
                const realIdx = events.indexOf(evt)
                const isEditing = editingId === realIdx
                return (
                  <motion.div key={realIdx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: displayIdx * 0.06 }}
                    style={{
                      background: isEditing ? 'var(--color-surface-alt)' : 'var(--color-surface)',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${isEditing ? 'var(--color-star)' : evt.type === 'live' ? 'rgba(224,88,128,0.35)' : evt.type === 'event' ? 'rgba(139,92,246,0.35)' : 'var(--color-border)'}`,
                      padding: isEditing ? 14 : 16, marginBottom: 12,
                    }}>
                    {isEditing ? (
                      <div style={{ display: 'grid', gap: 6 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 6 }}>
                          <input type="date" value={form.date || ''} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inStyle} />
                          <select value={form.type || 'live'} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={{ ...inStyle, width: 72 }}>
                            <option value="live">直播</option><option value="schedule">排档</option><option value="event">活动</option>
                          </select>
                          <input value={form.time || ''} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="时间" style={inStyle} />
                        </div>
                        <input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="标题" style={inStyle} />
                        <input value={form.day || ''} onChange={e => setForm(f => ({ ...f, day: e.target.value }))} placeholder="星期" style={inStyle} />
                        <textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="描述" rows={2} style={{ ...inStyle, resize: 'vertical' }} />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={saveEdit} style={{ ...actBtn, background: 'var(--color-star)', color: '#000' }}><HiSave size={13} /> 保存</button>
                          <button onClick={cancelEdit} style={{ ...actBtn, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-muted)' }}><HiBan size={13} /> 取消</button>
                          <button onClick={() => removeEvent(realIdx)} style={{ ...actBtn, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-rose)', marginLeft: 'auto' }}><HiTrash size={13} /> 删除</button>
                        </div>
                      </div>
                    ) : (
                      <div onClick={() => { if (isAdmin) startEdit(realIdx) }} style={{ cursor: isAdmin ? 'pointer' : 'default', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <div style={{ padding: '4px 10px', borderRadius: 20, background: evt.type === 'live' ? 'rgba(224,88,128,0.15)' : evt.type === 'event' ? 'rgba(139,92,246,0.15)' : 'rgba(139,92,246,0.08)', color: evt.type === 'live' ? 'var(--color-rose)' : 'var(--color-purple)', fontSize: '0.76rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {evt.type === 'live' ? '🔴 直播' : evt.type === 'event' ? '🎪 活动' : '📋 排档'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.95rem' }}>{evt.title}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)', marginTop: 4 }}>
                            {normDate(evt.date)} {evt.day} · {evt.time}
                          </div>
                          {evt.description && <div style={{ fontSize: '0.82rem', color: 'var(--color-text-dim)', marginTop: 4 }}>{evt.description}</div>}
                        </div>
                        {isAdmin && <HiPencil style={{ opacity: 0.3, color: 'var(--color-star)', fontSize: 15, flexShrink: 0, marginTop: 3 }} />}
                      </div>
                    )}
                  </motion.div>
                )
              })
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  )
}
