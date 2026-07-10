import { useEffect, useRef } from 'react'
import { usePlayer } from '../../context/PlayerContext'

export default function WaveformVisualizer() {
  const canvasRef = useRef(null)
  const { isPlaying } = usePlayer()
  const rafRef = useRef(null)
  const barsRef = useRef(new Array(64).fill(0))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      if (isPlaying) {
        // Simulate frequency data with smooth random
        barsRef.current = barsRef.current.map((v, i) => {
          const target = 0.1 + Math.random() * 0.9 * (1 - i / barsRef.current.length * 0.6)
          return v + (target - v) * 0.15
        })
      } else {
        // Idle — low ambient pulse
        barsRef.current = barsRef.current.map((v) => v * 0.95)
      }

      const barW = (W / barsRef.current.length) * 0.7
      const gap = (W / barsRef.current.length) * 0.3

      barsRef.current.forEach((v, i) => {
        const h = v * H * 0.8 + 2
        const x = i * (barW + gap) + gap / 2
        const y = H - h

        // Purple gradient
        const gradient = ctx.createLinearGradient(x, y, x, H)
        gradient.addColorStop(0, `rgba(139,92,246,${v})`)
        gradient.addColorStop(1, `rgba(109,40,217,${v * 0.6})`)

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.roundRect(x, y, barW, h, [barW / 2, barW / 2, 0, 0])
        ctx.fill()
      })

      rafRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(rafRef.current)
  }, [isPlaying])

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={60}
      style={{ width: '100%', height: 60, borderRadius: 'var(--radius-sm)' }}
    />
  )
}
