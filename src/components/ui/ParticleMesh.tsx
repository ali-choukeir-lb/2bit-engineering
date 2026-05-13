'use client'

import { useEffect, useRef } from 'react'

export default function ParticleMesh() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const mouse = { x: -999, y: -999 }
    let animId: number

    const particles: { x: number; y: number; vx: number; vy: number; size: number }[] = []

    function resize() {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      ctx.fillStyle = '#060d1a'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      particles.length = 0
      for (let i = 0; i < 90; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: Math.random() * 2 + 1,
        })
      }
    }

    function draw() {
      const W = canvas.width, H = canvas.height
      ctx.fillStyle = 'rgba(6,13,26,0.25)'
      ctx.fillRect(0, 0, W, H)

      particles.forEach(p => {
        const dx = mouse.x - p.x, dy = mouse.y - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 150) {
          p.vx -= (dx / dist) * 0.08
          p.vy -= (dy / dist) * 0.08
        }
        p.vx *= 0.98; p.vy *= 0.98
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
      })

      particles.forEach((a, i) => {
        particles.forEach((b, j) => {
          if (j <= i) return
          const dx = a.x - b.x, dy = a.y - b.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
            const mdx = mouse.x - mx, mdy = mouse.y - my
            const md = Math.sqrt(mdx * mdx + mdy * mdy)
            const prox = Math.max(0, 1 - md / 200)
            const alpha = (1 - dist / 120) * (0.12 + prox * 0.4)
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(59,130,246,${alpha})`
            ctx.lineWidth = 0.6 + prox
            ctx.stroke()
          }
        })
        const dx = mouse.x - a.x, dy = mouse.y - a.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const prox = Math.max(0, 1 - dist / 120)
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.size + prox * 4, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(96,165,250,${0.5 + prox * 0.5})`
        ctx.fill()
      })

      animId = requestAnimationFrame(draw)
    }

    const onMouseMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onMouseLeave = () => { mouse.x = -999; mouse.y = -999 }
    const onResize = () => resize()

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('resize', onResize)

    resize()
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{
        pointerEvents: 'none',
        background: '#060d1a',
        maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
      }}
    />
  )
}
