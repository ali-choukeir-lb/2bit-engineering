'use client'
import { useEffect, useRef } from 'react'

const CELL = 48

export default function CircuitBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let animId: number
    const mouse = { x: -9999, y: -9999 }

    type NK = string
    type Edge = { x1: number; y1: number; x2: number; y2: number }
    type Pulse = {
      x: number; y: number; nx: number; ny: number
      prevKey: NK; curKey: NK; nextKey: NK
      progress: number; speed: number; alpha: number
      hops: number; maxHops: number
    }

    let edges: Edge[] = []
    let nodeCoords: { x: number; y: number; isComponent: boolean }[] = []
    let adjacency: Map<NK, NK[]> = new Map()
    let pulses: Pulse[] = []

    function nk(x: number, y: number): NK { return `${x},${y}` }

    function buildGraph(W: number, H: number) {
      edges = []
      nodeCoords = []
      adjacency = new Map()
      const nodeSeen = new Map<NK, number>()

      const cols = Math.floor(W / CELL) + 2
      const rows = Math.floor(H / CELL) + 2

      function ensureNode(x: number, y: number) {
        const k = nk(x, y)
        if (!nodeSeen.has(k)) {
          nodeSeen.set(k, nodeCoords.length)
          nodeCoords.push({ x, y, isComponent: Math.random() < 0.06 })
          adjacency.set(k, [])
        }
        return k
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * CELL, y = r * CELL

          if (c < cols - 1 && Math.random() < 0.52) {
            const nx = (c + 1) * CELL
            const k1 = ensureNode(x, y), k2 = ensureNode(nx, y)
            edges.push({ x1: x, y1: y, x2: nx, y2: y })
            adjacency.get(k1)!.push(k2)
            adjacency.get(k2)!.push(k1)
          }

          if (r < rows - 1 && Math.random() < 0.52) {
            const ny = (r + 1) * CELL
            const k1 = ensureNode(x, y), k2 = ensureNode(x, ny)
            edges.push({ x1: x, y1: y, x2: x, y2: ny })
            adjacency.get(k1)!.push(k2)
            adjacency.get(k2)!.push(k1)
          }
        }
      }
    }

    function spawnPulse() {
      const allKeys = Array.from(adjacency.keys())
      if (allKeys.length < 2) return
      const startKey = allKeys[Math.floor(Math.random() * allKeys.length)]
      const neighbors = adjacency.get(startKey)
      if (!neighbors || neighbors.length === 0) return
      const nextKey = neighbors[Math.floor(Math.random() * neighbors.length)]
      const [sx, sy] = startKey.split(',').map(Number)
      const [nx, ny] = nextKey.split(',').map(Number)
      pulses.push({
        x: sx, y: sy, nx, ny,
        prevKey: startKey, curKey: startKey, nextKey,
        progress: Math.random(),
        speed: 0.018 + Math.random() * 0.022,
        alpha: 0.65 + Math.random() * 0.35,
        hops: 0,
        maxHops: 6 + Math.floor(Math.random() * 18),
      })
    }

    function resize() {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      buildGraph(canvas.width, canvas.height)
      pulses = []
      const count = Math.min(40, Math.floor((canvas.width * canvas.height) / 22000) + 12)
      for (let i = 0; i < count; i++) spawnPulse()
    }

    function segDist(x1: number, y1: number, x2: number, y2: number) {
      const mx = mouse.x, my = mouse.y
      const dx = x2 - x1, dy = y2 - y1
      const len2 = dx * dx + dy * dy
      if (len2 === 0) return Math.hypot(mx - x1, my - y1)
      const t = Math.max(0, Math.min(1, ((mx - x1) * dx + (my - y1) * dy) / len2))
      return Math.hypot(mx - (x1 + t * dx), my - (y1 + t * dy))
    }

    function draw() {
      const W = canvas.width, H = canvas.height
      ctx.fillStyle = 'rgba(6,13,26,0.32)'
      ctx.fillRect(0, 0, W, H)

      // Traces
      edges.forEach(e => {
        const d = segDist(e.x1, e.y1, e.x2, e.y2)
        const prox = Math.max(0, 1 - d / 170)
        ctx.beginPath()
        ctx.moveTo(e.x1, e.y1)
        ctx.lineTo(e.x2, e.y2)
        ctx.strokeStyle = `rgba(0,90,220,${0.13 + prox * 0.48})`
        ctx.lineWidth = 1.2 + prox * 1.8
        ctx.stroke()
      })

      // Vias and component pads
      nodeCoords.forEach(n => {
        const d = Math.hypot(mouse.x - n.x, mouse.y - n.y)
        const prox = Math.max(0, 1 - d / 140)

        if (n.isComponent) {
          // Component pad: square with rounded corners
          const size = 7 + prox * 3
          ctx.beginPath()
          ctx.roundRect(n.x - size / 2, n.y - size / 2, size, size, 2)
          ctx.fillStyle = `rgba(0,90,220,${0.3 + prox * 0.55})`
          ctx.fill()
          // Inner marking
          ctx.beginPath()
          ctx.arc(n.x, n.y, 2, 0, Math.PI * 2)
          ctx.fillStyle = '#060d1a'
          ctx.fill()
        } else {
          // Via: ring with drill hole
          ctx.beginPath()
          ctx.arc(n.x, n.y, 4 + prox * 2.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(0,90,220,${0.22 + prox * 0.5})`
          ctx.fill()
          ctx.beginPath()
          ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2)
          ctx.fillStyle = '#060d1a'
          ctx.fill()
        }
      })

      // Pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.progress += p.speed

        if (p.progress >= 1) {
          p.progress = 0
          p.hops++
          p.prevKey = p.curKey
          p.curKey = p.nextKey
          p.x = p.nx; p.y = p.ny

          if (p.hops >= p.maxHops) {
            pulses.splice(i, 1)
            spawnPulse()
            continue
          }

          const neighbors = adjacency.get(p.curKey) ?? []
          const fwd = neighbors.filter(n => n !== p.prevKey)
          const nextKey = (fwd.length > 0 ? fwd : neighbors)[Math.floor(Math.random() * (fwd.length || neighbors.length))]

          if (!nextKey) { pulses.splice(i, 1); spawnPulse(); continue }

          p.nextKey = nextKey
          const parts = nextKey.split(',')
          p.nx = +parts[0]; p.ny = +parts[1]
        }

        const t = p.progress
        const px = p.x + (p.nx - p.x) * t
        const py = p.y + (p.ny - p.y) * t

        // Glow halo
        const g = ctx.createRadialGradient(px, py, 0, px, py, 14)
        g.addColorStop(0, `rgba(120,180,255,${p.alpha * 0.45})`)
        g.addColorStop(0.3, `rgba(0,90,220,${p.alpha * 0.22})`)
        g.addColorStop(1, 'rgba(0,90,220,0)')
        ctx.beginPath()
        ctx.arc(px, py, 14, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()

        // Bright core
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${p.alpha * 0.55})`
        ctx.fill()
      }

      animId = requestAnimationFrame(draw)
    }

    const onMouseMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onMouseLeave = () => { mouse.x = -9999; mouse.y = -9999 }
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
        background: 'transparent',
        maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
      }}
    />
  )
}
