import { createContext, useContext, useState, useCallback } from 'react'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [likedSongs, setLikedSongs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('saman-liked') || '[]') }
    catch { return [] }
  })

  const play = useCallback((track) => {
    setCurrentTrack(track)
    setIsPlaying(true)
  }, [])

  const togglePlay = useCallback(() => {
    setIsPlaying(p => !p)
  }, [])

  const stop = useCallback(() => {
    setIsPlaying(false)
    setCurrentTrack(null)
  }, [])

  const toggleLike = useCallback((trackId) => {
    setLikedSongs(prev => {
      const next = prev.includes(trackId)
        ? prev.filter(id => id !== trackId)
        : [...prev, trackId]
      localStorage.setItem('saman-liked', JSON.stringify(next))
      return next
    })
  }, [])

  const isLiked = useCallback((trackId) => likedSongs.includes(trackId), [likedSongs])

  // Get embed info for playback
  const getEmbedInfo = useCallback((track) => {
    if (!track?.embed) return { type: null, url: null, isFile: false, fileType: null }
    const { type, id, fileName } = track.embed
    if (!id && !type) return { type: null, url: null, isFile: false, fileType: null }

    // File uploads (data URLs)
    if (type === 'video-file' || type === 'audio-file') {
      return { type, url: id, isFile: true, fileType: type, fileName }
    }

    // External platform embeds
    if (!id) return { type, url: null, isFile: false, fileType: null }
    switch (type) {
      case 'bilibili':
        return { type, url: `https://player.bilibili.com/player.html?bvid=${id}&autoplay=1&danmaku=0&page=1`, isFile: false, fileType: null }
      case 'netease':
        return { type, url: `https://music.163.com/outchain/player?type=2&id=${id}&auto=1&height=66`, isFile: false, fileType: null }
      case 'qq':
        return { type, url: `https://y.qq.com/n/ryqq/player?id=${id}`, isFile: false, fileType: null }
      default:
        return { type, url: null, isFile: false, fileType: null }
    }
  }, [])

  // Legacy compat
  const getEmbedUrl = useCallback((track) => {
    const info = getEmbedInfo(track)
    return info.url
  }, [getEmbedInfo])

  return (
    <PlayerContext.Provider value={{
      currentTrack, isPlaying, likedSongs,
      play, togglePlay, stop, toggleLike, isLiked,
      getEmbedUrl, getEmbedInfo, setCurrentTrack, setIsPlaying
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be inside PlayerProvider')
  return ctx
}
