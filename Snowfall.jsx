import React, { useEffect, useRef } from 'react'

const random = (lo, hi) => lo + Math.random() * (hi - lo)
const tau = Math.PI * 2

// Draw each crystal once. Its six branches rotate together when it falls.
function makeCrystal(style) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 96
  const c = sprite.getContext('2d')
  c.translate(48, 48)
  c.lineWidth = style === 1 ? 4.4 : 4.9
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = '#fff9ee'
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    c.moveTo(0, 0)
    c.lineTo(0, -42)
    for (const sign of [-1, 1]) {
      c.moveTo(0, -23)
      c.lineTo(sign * 11, -33)
      if (style === 1) {
        c.moveTo(0, -15)
        c.lineTo(sign * 9, -21)
      }
      if (style === 2) {
        c.moveTo(0, -11)
        c.lineTo(sign * 9.5, -5.5)
      }
    }
    c.rotate(tau / 6)
  }
  c.stroke()
  return sprite
}

function powder() {
  const point = document.createElement('canvas')
  point.width = point.height = 22
  const ctx = point.getContext('2d')
  const glow = ctx.createRadialGradient(11, 11, 0, 11, 11, 11)
  glow.addColorStop(0, '#fffdf8')
  glow.addColorStop(.45, '#fff9edf0')
  glow.addColorStop(.75, '#fff9ed7d')
  glow.addColorStop(1, '#fff9ed00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 22, 22)
  return point
}

export default function Snowfall({paused, enabled}) {
  const canvas = useRef(null)
  const controls = useRef(null)
  useEffect(() => {
    if (!enabled) return
    const node = canvas.current
    const context = node.getContext('2d', {alpha:true})
    if (!context) return
    const textures = [powder(), makeCrystal(0), makeCrystal(1), makeCrystal(2)]
    const particles = []
    let w = 0, h = 0, dpr = 1, seconds = 0, last = 0, frame = 0, stopped = false
    let zones = []

    function measureText() {
      const blocks = document.querySelectorAll('.brand,h1,.special,.cta,.catalogIntro,.courseInfo,.curriculum,.byline,.footColumns,.footBottom')
      const top = window.scrollY
      zones = Array.from(blocks, item => {
        const r = item.getBoundingClientRect()
        return [r.left - 6, r.top + top - 4, r.right + 6, r.bottom + top + 4]
      })
    }
    function createParticle(index) {
      const crystal = index % 7 === 0
      const depth = crystal ? random(.4, 1) : Math.pow(Math.random(), 1.65)
      const scale = w < 700 ? .81 : 1
      return {
        sprite: crystal ? 1 + (index % 3) : 0,
        x: random(0, w), y: random(-12, h + 12),
        size: (crystal ? (5 + depth * 14) : (1.45 + depth * 4)) * scale,
        speed: (10 + 35 * depth) * random(.8, 1.18) * scale,
        drift: random(-5, 6), swing: random(4, 16) * (.5 + depth),
        phase: random(0, tau), rate: random(.52, 1.24),
        spin: random(-.54, .54), depth,
        alpha: crystal ? random(.43, .84) : random(.22, .76)
      }
    }
    function resize() {
      const oldW = w, oldH = h
      w = node.clientWidth
      h = node.clientHeight
      if (!w || !h) return
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5600000 / (w*h)))
      node.width = Math.round(w * dpr)
      node.height = Math.round(h * dpr)
      if (oldW && oldH) {
        for (const p of particles) {p.x *= w/oldW; p.y *= h/oldH}
      }
      const count = Math.max(34,Math.min(250,Math.round(w*h / (w<700 ? 6200 : 9300))))
      if (particles.length > count) particles.length = count
      while (particles.length < count) particles.push(createParticle(particles.length))
      measureText()
    }
    function draw(now) {
      frame = requestAnimationFrame(draw)
      if (last && now - last < 15) return
      const dt = last ? Math.min((now - last) / 1000, .05) : 0
      last = now
      seconds += dt
      const currentY = window.scrollY
      const breeze = Math.sin(seconds*.56)*8 + Math.sin(seconds*.21)*9
      context.setTransform(1,0,0,1,0,0)
      context.clearRect(0,0,node.width,node.height)
      for (const p of particles) {
        const phase = p.phase + seconds*p.rate
        p.x += dt * (p.drift + breeze*p.depth + p.swing*Math.sin(phase))
        p.y += dt * p.speed * (1 + .12 * Math.cos(phase))
        if (p.y > h+14) {p.y = -14; p.x = random(0,w)}
        if (p.x > w + 14) p.x = -14
        if (p.x < -14) p.x = w + 14
        const worldY = p.y + currentY
        let strength = 1
        for(const [x0, y0, x1, y1] of zones) {
          if (worldY < y0-24 || worldY > y1+24 || p.x < x0-24 || p.x > x1+24) continue
          const distance = Math.max(x0-p.x, p.x-x1, y0-worldY, worldY-y1, 0)
          strength = Math.min(strength, .15 + .85*distance/24)
          if (distance === 0) break
        }
        context.globalAlpha = strength * p.alpha * (.9+.1*Math.sin(phase*1.35))
        context.setTransform(dpr,0,0,dpr,p.x*dpr,p.y*dpr)
        if (p.sprite) {
          context.rotate(p.phase+p.spin*seconds+.18*Math.sin(phase))
          context.scale(.87+.13*Math.cos(phase*.67),1)
        }
        context.drawImage(textures[p.sprite], -p.size/2, -p.size/2, p.size, p.size)
      }
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (!document.hidden && !stopped) frame = requestAnimationFrame(draw)
    }
    controls.current = {pause(value) {stopped = value; sync()}}
    resize()
    const size = new ResizeObserver(measureText)
    size.observe(document.body)
    window.addEventListener('resize',resize)
    document.addEventListener('visibilitychange',sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      window.removeEventListener('resize',resize)
      document.removeEventListener('visibilitychange',sync)
      controls.current = null
    }
  }, [enabled])
  useEffect(() => {controls.current?.pause(paused)}, [paused,enabled])
  return enabled ? <canvas ref={canvas} aria-hidden="true" className="snowfall"/> : null
}
