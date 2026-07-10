import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SongRow from './SongRow'
import songsData from '../../data/songs.json'

const categories = songsData.categories

function getMergedSongs() {
  try {
    const custom = JSON.parse(localStorage.getItem('saman-custom-songs') || '[]')
    const edits = JSON.parse(localStorage.getItem('saman-song-edits') || '{}')
    const merged = [...custom, ...songsData.catalog]
    return merged.map(s => edits[s.id] ? { ...s, title: edits[s.id].title || s.title, cover: edits[s.id].cover !== undefined ? edits[s.id].cover : s.cover, embed: { type: edits[s.id].embedType || s.embed?.type, id: edits[s.id].embedId || s.embed?.id }, category: edits[s.id].category || s.category, isOriginal: edits[s.id].isOriginal !== undefined ? edits[s.id].isOriginal : s.isOriginal, description: edits[s.id].description !== undefined ? edits[s.id].description : s.description } : s)
  } catch { return songsData.catalog }
}

export default function SongList() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [allSongs, setAllSongs] = useState(getMergedSongs)

  // Listen for admin edits from other components
  useEffect(() => {
    const handler = () => setAllSongs(getMergedSongs())
    window.addEventListener('saman-songs-updated', handler)
    return () => window.removeEventListener('saman-songs-updated', handler)
  }, [])

  const filtered = useMemo(() => {
    let list = activeCategory === 'all'
      ? allSongs
      : allSongs.filter(s => s.category === activeCategory)

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(s =>
        s.title.toLowerCase().includes(q) ||
        s.tags?.some(t => t.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q)
      )
    }
    return list
  }, [activeCategory, search, allSongs])

  return (
    <div>
      {/* Search */}
      <div style={{ marginBottom: 20, position: 'relative' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索歌曲、分类、标签..."
          style={{
            width: '100%', padding: '10px 16px 10px 40px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text)',
            fontSize: '0.9rem',
          }}
        />
        <span style={{ position: 'absolute', left: 14, top: 10, color: 'var(--color-muted)', fontSize: 18 }}>
          🔍
        </span>
      </div>

      {/* Category tabs */}
      <div style={{
        display: 'flex', gap: 8, overflowX: 'auto',
        paddingBottom: 12, marginBottom: 16,
        scrollbarWidth: 'none',
      }}>
        {categories.map(({ key, label, icon }) => (
          <motion.button
            key={key}
            onClick={() => setActiveCategory(key)}
            whileTap={{ scale: 0.95 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              padding: '8px 16px', borderRadius: 'var(--radius-full)',
              border: key === activeCategory
                ? '1.5px solid var(--color-star)'
                : '1px solid var(--color-border)',
              background: key === activeCategory
                ? 'rgba(255,215,0,0.1)'
                : 'var(--color-surface)',
              color: key === activeCategory
                ? 'var(--color-star)'
                : 'var(--color-text-dim)',
              fontSize: '0.85rem', fontWeight: 500,
              cursor: 'pointer', whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}
          >
            {icon} {label}
          </motion.button>
        ))}
      </div>

      {/* Song list */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory + search}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-muted)' }}>
              没有找到匹配的歌曲
            </div>
          ) : (
            <>
              {filtered.map((song, i) => (
                <SongRow key={song.id} song={song} index={i} />
              ))}
              <div style={{
                textAlign: 'center', padding: '16px 0',
                fontSize: '0.82rem', color: 'var(--color-muted)',
                borderTop: '1px solid var(--color-border)', marginTop: 16,
              }}>
                共 {filtered.length} 首 · {activeCategory === 'all' ? '全部分类' : categories.find(c => c.key === activeCategory)?.label}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
