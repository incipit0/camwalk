import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { clamp, type Point } from '@camwalk/shared'
import { glint, gradient, layer, light, line, oval, poly, rect, rng, type C } from '../art/pixel'
import { chime } from '../sound'
import type { GameProps } from './types'

const W = 384,
  H = 192
const gold = '#f6c771',
  bronze = '#ad7147',
  ink = '#172436',
  white = '#fffbe3'
const spectrum = ['#ff636d', '#ff9b47', '#ffdf57', '#7bf385', '#52edee', '#7f98ff', '#db86ff']
const notes = [880, 740, 659, 554, 440]
const crystals = notes.map((_, i) => ({ x: 341 + 4 * (i % 2), y: 36 + i * 30 }))
const lamp = { x: 36, y: H / 2 }
const location = (point: Point) => ({ x: point.x * W, y: point.y * H })
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

function ring(c: C, x: number, y: number, r: number, color: string) {
  for (let i = 0; i <= r; i++) {
    const d = Math.round(Math.sqrt(r * r - i * i))
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        rect(c, x + i * a, y + d * b, 1, 1, color)
        rect(c, x + d * a, y + i * b, 1, 1, color)
      }
  }
}

// The wood grain, engraved brass scales and compass marks never move.
function table() {
  const c = layer(W, H),
    rnd = rng(4381)
  gradient(c, 0, H, '#1d3343', '#133541', '#202941')
  for (let i = 0; i < 1200; i++) rect(c, rnd(W), rnd(H), 1, 1, '#a8d9be13')
  for (let x = 0; x < W; x += 12)
    for (let y = 0; y < H; y += 12) {
      rect(c, x, y, 1, 1, '#b3e5ca46')
    }
  for (const r of [35, 63, 67]) ring(c, W / 2, H / 2, r, '#8fc0a329')
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24,
      x = Math.cos(a),
      y = Math.sin(a),
      r = i % 6 ? 62 : 55
    line(c, 192 + x * r, 96 + y * r, 192 + 66 * x, 96 + 66 * y, '#a8c99e44')
  }
  for (const dir of [-1, 1]) {
    const y = dir === 1 ? 0 : H - 1,
      x = dir === 1 ? 0 : W - 1
    for (const [i, tone] of [
      ink,
      '#905033',
      '#bc7941',
      '#804330',
      '#753934',
      '#a66240',
      bronze,
      gold,
      '#664234',
      ink,
    ].entries()) {
      rect(c, 0, y + dir * i, W, 1, tone)
      rect(c, x + dir * i, 0, 1, H, tone)
    }
    for (let i = 24; i < W - 23; i += 6) {
      const size = i % 24 ? 2 : 5
      line(c, i, y + dir * 11, i, y + dir * (11 + size), '#c3a57299')
    }
    for (const cx of [9, W - 10]) {
      const cy = y + dir * 9
      oval(c, cx, cy, 7, 7, '#6c452f')
      oval(c, cx, cy - 1, 6, 6, bronze)
      ring(c, cx, cy - 1, 5, gold)
      line(c, cx - 2, cy + 1, cx + 2, cy - 3, ink)
    }
  }
  for (const { x, y } of crystals) {
    rect(c, x, y - 2, W - x - 11, 5, bronze)
    rect(c, x, y - 2, W - x - 11, 1, gold)
    ring(c, x, y, 13, '#7a7459')
  }
  rect(c, 10, 88, 26, 16, bronze)
  rect(c, 10, 89, 26, 3, gold)
  for (let x = 11; x < 23; x += 4) rect(c, x, 87, 2, 18, '#63443b')
  for (const [i, col] of [ink, gold, bronze, '#72473b', '#fe9b41', '#ffdc72', white].entries()) {
    oval(c, lamp.x, lamp.y, 16 - i * 2, 16 - i * 2, col)
  }
  return c.canvas
}

function beam(c: C, from: Point, to: Point, color: string, time: number) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(from.x, from.y)
  c.lineTo(to.x, to.y)
  for (const [w, opacity] of [
    [10, 0.08],
    [5, 0.16],
    [1.8, 0.78],
  ]) {
    c.strokeStyle = color
    c.globalAlpha = opacity
    c.lineWidth = w
    c.stroke()
  }
  c.restore()
  const t = time % 1
  rect(c, from.x + t * (to.x - from.x), from.y + t * (to.y - from.y), 2, 2, white)
}

function instrument(c: C, p: Point, angle: number | null, grabbed: boolean, t: number) {
  c.save()
  c.translate(Math.round(p.x), Math.round(p.y))
  oval(c, 0, 4, 19, 17, '#11162b88')
  ring(c, 0, 0, 20, grabbed ? white : bronze)
  ring(c, 0, 0, 18, grabbed ? gold : '#947653')
  for (let i = 0; i < 4; i++) {
    const a = t * 0.4 + (i * Math.PI) / 2
    glint(c, Math.cos(a) * 20, Math.sin(a) * 20, 1, gold)
  }
  if (angle !== null) {
    // A hinged mirror bisects the incoming and outgoing beam angles.
    const dx = 15 * Math.cos(angle),
      dy = 15 * Math.sin(angle)
    for (const [i, color] of [white, '#b6fdff', '#77ccdf', '#547bb2', ink, gold, bronze].entries()) {
      line(c, -dx, -dy + i, dx, dy + i, color)
    }
    for (const sign of [-1, 1]) {
      oval(c, sign * dx, sign * dy + 2, 3, 4, bronze)
      oval(c, sign * dx, sign * dy + 1, 2, 2, gold)
    }
  } else {
    poly(c, [-15, 10, 0, -16, 15, 10], '#b2e7ff')
    poly(c, [-14, 9, 0, -14, 0, 2], '#80cfee')
    poly(c, [0, -14, 0, 2, 13, 9], '#8782e4')
    poly(c, [-13, 9, 0, 2, 13, 9], '#4b84b9')
    line(c, -14, 9, 0, -16, white)
    line(c, 0, -14, 9, 7, '#fbd7ff')
    line(c, -14, 9, 14, 9, '#f7c8ef')
    line(c, -9, 6, -4, -3, white)
  }
  light(c, 0, 0, 17, '#d1f6ffad')
  glint(c, 0, 0, 3, white)
  c.restore()
}

function gem(c: C, { x, y }: Point, colors: string[]) {
  const active = colors.length > 0
  c.save()
  c.translate(x, y)
  poly(c, [0, -12, 8, -2, 8, 3, 0, 12, -8, 3, -8, -2], '#384a76')
  poly(c, [0, -11, 7, -1, -7, -1], '#7c97ab')
  poly(c, [-7, -1, 0, -11, -3, 1, 0, 11], '#b4c5ca')
  poly(c, [3, 0, 7, -1, 0, 10], '#597e9b')
  if (active) {
    c.globalCompositeOperation = 'lighter'
    for (const col of colors) {
      light(c, 0, 0, 25, col + 'cc')
      poly(c, [0, -12, 8, 0, 0, 12, -8, 0], col + '61')
    }
    glint(c, -3, -4, 2)
  }
  c.restore()
}

type Spark = Point & { start: number; color: string; dx: number; dy: number }

export function Prism({ game, input, paused }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const mirrors = useRef(game.mirrors)
  const grabs = useRef(new Map<number, number>())
  const selected = useRef(0)
  const [lit, setLit] = useState(0)
  mirrors.current = game.mirrors

  useEffect(() => {
    if (paused) {
      grabs.current.clear()
      return
    }
    const el = canvas.current!,
      c = el.getContext('2d')!,
      base = table()
    const lastNote = notes.map(() => -1)
    let previous: string[] | undefined,
      sparks: Spark[] = [],
      frame: number
    function draw(ms: number) {
      const time = ms / 1000
      const [mirror, prism] = mirrors.current.map(location)
      const incoming = Math.atan2(mirror.y - lamp.y, mirror.x - lamp.x)
      const outgoing = Math.atan2(prism.y - mirror.y, prism.x - mirror.x)
      c.drawImage(base, 0, 0)
      light(c, lamp.x, lamp.y, 30 + 3 * Math.sin(time * 2), '#ffc450a0')
      beam(c, lamp, mirror, white, time)
      beam(c, mirror, prism, white, time + 0.5)
      const hits = crystals.map(() => [] as string[])
      spectrum.forEach((color, i) => {
        const slope = Math.tan(outgoing * 0.43 + (i - 3) * 0.17)
        const edge = slope < 0 ? 11 : H - 11
        const dx = Math.min(W - 11 - prism.x, slope ? (edge - prism.y) / slope : Infinity)
        const end = { x: prism.x + dx, y: prism.y + slope * dx }
        for (const [j, gem] of crystals.entries()) {
          // Evaluate the ray at the diamond's centre line, allowing for its width at steep angles.
          const dy = prism.y + slope * (gem.x - prism.x) - gem.y
          if (gem.x <= end.x && Math.abs(dy) <= Math.max(12, Math.abs(slope) * 8)) {
            hits[j].push(color)
            end.x = gem.x
            end.y = gem.y + dy
            break
          }
        }
        beam(c, prism, end, color, time * 0.9 + i * 0.13)
      })
      const active = [...grabs.current.values()]
      if (document.activeElement === el) active.push(selected.current)
      instrument(c, mirror, (incoming + outgoing) / 2, active.includes(0), time)
      instrument(c, prism, null, active.includes(1), time)
      const signatures = hits.map((colors) => colors.join(''))
      const chord: number[] = []
      hits.forEach((colors, i) => {
        const p = crystals[i]
        gem(c, p, colors)
        if (!colors.length || !previous || previous[i] === signatures[i] || time - lastNote[i] < 0.25) return
        lastNote[i] = time
        chord.push(notes[i])
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5
          sparks.push({
            ...p,
            start: time,
            color: colors[k % colors.length],
            dx: 33 * Math.cos(a),
            dy: 33 * Math.sin(a) - 24,
          })
        }
      })
      if (chord.length) chime(chord, 0.55)
      if (!previous || signatures.some((s, i) => s !== previous![i])) setLit(signatures.filter(Boolean).length)
      previous = signatures
      sparks = sparks.filter((p) => time - p.start < 0.65)
      for (const p of sparks) {
        const t = time - p.start
        glint(c, p.x + t * p.dx, p.y + t * p.dy + 42 * t * t, t < 0.23 ? 1 : 0, p.color)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [paused])

  function move(index: number, p: Point) {
    if (paused) return
    const x = clamp(p.x / W, index ? 0.53 : 0.17, index ? 0.78 : 0.43)
    input({ mirror: { index, x, y: clamp(p.y / H, 0.17, 0.83) } })
  }
  function pointer(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const p = { x: ((e.clientX - box.left) / box.width) * W, y: ((e.clientY - box.top) / box.height) * H }
    if (paused) return
    if (e.type === 'pointerdown') {
      const [a, b] = mirrors.current.map((m) => distance(location(m), p))
      const index = a < b ? 0 : 1
      selected.current = index
      grabs.current.set(e.pointerId, index)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const index = grabs.current.get(e.pointerId)
    if (index !== undefined) move(index, p)
  }
  return (
    <>
      <canvas
        className="game-board"
        ref={canvas}
        width={W}
        height={H}
        tabIndex={0}
        aria-label="Light table. Arrow keys move the selected piece. Enter switches between the mirror and prism."
        style={{ touchAction: 'none', cursor: 'grab' }}
        onPointerDown={pointer}
        onPointerMove={pointer}
        onLostPointerCapture={(e) => grabs.current.delete(e.pointerId)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && !e.key.startsWith('Arrow')) return
          e.preventDefault()
          e.stopPropagation()
          if (e.key === 'Enter') {
            selected.current = 1 - selected.current
            return
          }
          const p = location(mirrors.current[selected.current])
          if (e.key === 'ArrowLeft') p.x -= 3
          if (e.key === 'ArrowRight') p.x += 3
          if (e.key === 'ArrowUp') p.y -= 3
          if (e.key === 'ArrowDown') p.y += 3
          move(selected.current, p)
        }}
      />
      <p>
        Drag the mirror and prism to mix colours and play the crystals. <strong>{lit} of 5 lit</strong>
      </p>
    </>
  )
}
