import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const starChars = ['✦', '✧', '⋆', '⭑', '✶', '⭐', '💫', '✨']

function SparkleParticle({ x, y }) {
  const angle = Math.random() * Math.PI * 2
  const distance = 25 + Math.random() * 55
  const tx = Math.cos(angle) * distance
  const ty = Math.sin(angle) * distance
  const size = 10 + Math.random() * 18
  const char = starChars[Math.floor(Math.random() * starChars.length)]
  const gold = Math.random() > 0.35

  return (
    <motion.span
      initial={{ x: 0, y: 0, opacity: 1, scale: 0.2 }}
      animate={{ x: tx, y: ty + 10, opacity: 0, scale: [0.2, 1.6, 0.4] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 + Math.random() * 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        position: 'fixed', left: x, top: y, fontSize: size,
        color: gold ? '#FFD700' : '#A78BFA',
        pointerEvents: 'none', zIndex: 9999, lineHeight: 1,
        userSelect: 'none', fontFamily: 'sans-serif',
        filter: gold ? 'drop-shadow(0 0 4px #FFD700)' : 'drop-shadow(0 0 4px #8B5CF6)',
      }}
    >
      {char}
    </motion.span>
  )
}

/**
 * Wraps children and triggers star sparkle particles on click.
 * Usage: <SparkleButton onClick={handler}>Click me</SparkleButton>
 * Or wrap any element: <SparkleWrapper><div onClick={...}>...</div></SparkleWrapper>
 */
export function SparkleButton({ children, onClick, style, ...props }) {
  const [sparks, setSparks] = useState([])

  const handleClick = useCallback((e) => {
    const { clientX, clientY } = e
    const ids = Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      x: clientX + (Math.random() - 0.5) * 20,
      y: clientY + (Math.random() - 0.5) * 10,
    }))
    setSparks(prev => [...prev, ...ids])
    setTimeout(() => setSparks(prev => prev.filter(s => !ids.find(n => n.id === s.id))), 1000)
    onClick?.(e)
  }, [onClick])

  return (
    <>
      <AnimatePresence>
        {sparks.map(s => <SparkleParticle key={s.id} x={s.x} y={s.y} />)}
      </AnimatePresence>
      <button onClick={handleClick} style={{ border: 'none', cursor: 'pointer', ...style }} {...props}>
        {children}
      </button>
    </>
  )
}

/**
 * Hook-based sparkle trigger for any element.
 * Call triggerSparkle(e.clientX, e.clientY) in your onClick handler.
 */
export function useSparkle() {
  const [sparks, setSparks] = useState([])

  const triggerSparkle = useCallback((clientX, clientY) => {
    const ids = Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      x: clientX + (Math.random() - 0.5) * 20,
      y: clientY + (Math.random() - 0.5) * 10,
    }))
    setSparks(prev => [...prev, ...ids])
    setTimeout(() => setSparks(prev => prev.filter(s => !ids.find(n => n.id === s.id))), 1000)
  }, [])

  const SparkleOverlay = () => (
    <AnimatePresence>
      {sparks.map(s => <SparkleParticle key={s.id} x={s.x} y={s.y} />)}
    </AnimatePresence>
  )

  return { triggerSparkle, SparkleOverlay }
}
