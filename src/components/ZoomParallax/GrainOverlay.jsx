import { useEffect, useRef } from 'react'
import { animate } from 'framer-motion'

export default function GrainOverlay({ className, animateFall, completeImmediately, onComplete }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let width = 0
    let height = 0
    let edge = []
    let particles = []
    let progress = animateFall ? 0 : 1

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      let seed = 7291
      const random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 4294967296
      }
      edge = Array.from({ length: Math.ceil(width / 3) + 1 }, () => height * (0.26 + random() * 0.12))
      particles = Array.from({ length: Math.round(width * 5) }, () => ({
        x: random() * width,
        y: Math.pow(random(), 2.4) * height,
        size: 0.4 + random() * 1.8,
        opacity: 0.25 + random() * 0.7,
        speed: 0.7 + random() * 0.8,
        distance: height * (1 + random() * 0.4),
      }))
      draw(progress)
    }

    const draw = (amount) => {
      progress = amount
      context.clearRect(0, 0, width, height)
      const drop = height * (1 - amount)
      context.fillStyle = '#050505'
      context.beginPath()
      context.moveTo(0, -height)
      context.lineTo(width, -height)
      for (let index = edge.length - 1; index >= 0; index--) {
        context.lineTo(index * 3, edge[index] - drop)
      }
      context.closePath()
      context.fill()

      for (const particle of particles) {
        const y = particle.y - particle.distance * (1 - Math.pow(amount, particle.speed))
        if (y < 0) continue
        context.fillStyle = `rgba(0, 0, 0, ${particle.opacity})`
        context.fillRect(particle.x, y, particle.size, particle.size)
      }
    }

    resize()
    window.addEventListener('resize', resize)

    if (!animateFall) {
      if (completeImmediately) onComplete()
      return () => window.removeEventListener('resize', resize)
    }

    const controls = animate(0, 1, {
      duration: 1.4,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: draw,
      onComplete,
    })
    return () => {
      controls.stop()
      window.removeEventListener('resize', resize)
    }
  }, [animateFall, completeImmediately, onComplete])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
