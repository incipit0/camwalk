import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import { clamp, coats, type Point } from '@camwalk/shared'
import { glint, gradient, layer, light, line, oval, poly, rect, rng, type C } from '../art/pixel'
import { visitor } from '../art/avatars'
import { chime } from '../sound'
import type { GameProps } from './types'

const W = 376,
  H = 188,
  travelX = 476,
  travelY = 252
const gold = '#ffd78d',
  white = '#fff8d6'

function planet(c: C) {
  light(c, 0, 0, 64, '#ffb27688')
  function rings(front: boolean) {
    for (let r = 46; r <= 62; r++) {
      if (r === 55 || r === 56) continue
      const color = ['#c487a8', '#ffe3b1', '#ffb587', '#fff1c1'][r % 4]
      for (let t = 0; t <= Math.PI; t += 0.01) {
        const x = r * Math.cos(t),
          y = (front ? 1 : -1) * r * 0.24 * Math.sin(t)
        rect(c, x + 0.33 * y, y - x * 0.33, 1, 1, color)
      }
    }
  }
  rings(false)
  const bands = ['#de7773', '#f79477', '#ffa66d', '#ffbd78', '#ffcb81', '#ffa469', '#ffb874', '#ffd995']
  for (let y = -33; y <= 33; y++) {
    for (let x = -33; x <= 33; x++) {
      const z = Math.sqrt(33 ** 2 - x * x - y * y)
      if (!Number.isFinite(z)) continue
      const sun = z - x - 0.8 * y
      const row = Math.floor((70 + y + 0.31 * x - 0.2 * z) / 3)
      const color =
        sun < -16
          ? '#6c5386'
          : sun < 0
            ? '#aa597f'
            : sun < 10
              ? '#d46b74'
              : z < 8
                ? white
                : bands[row % bands.length]
      rect(c, x, y, 1, 1, color)
    }
  }
  rings(true)
  oval(c, 47, -37, 6, 6, '#9187bf')
  oval(c, 45, -39, 4, 4, '#fff6d5')
  glint(c, -29, -14, 4)
}

function punt(c: C) {
  for (let i = 0; i < 6; i++) {
    line(c, -82 + i * 5, 25 + i * 3, -33, 13 + i * 3, ['#fcb787', '#ed88c4', '#9bcafa'][i % 3])
  }
  visitor(c, -23, 20, coats.Moss, 1, 1, 0)
  visitor(c, 14, 20, coats.Rose, 0, 1, 0)
  line(c, -54, 42, -3, -38, '#99596b', 3)
  line(c, -54, 42, -3, -38, gold)
  glint(c, -2, -38, 4)
  poly(c, [-58, 14, 60, 9, 48, 25, -47, 30], '#653851')
  poly(c, [-55, 16, 56, 11, 46, 22, -45, 27], '#be6644')
  line(c, -58, 13, 59, 8, gold, 3)
  line(c, -49, 23, 50, 18, '#e49954')
  for (let i = 0; i < 3; i++) {
    const y = i * 6
    poly(c, [30, 14 + y, 42, 1 + y, 67 - y, -7 + y, 56 - y, 7 + y], '#ddc5eb')
    line(c, 40, 2 + y, 65 - y, -7 + y, white, 2)
  }
  for (const [x, y] of [
    [-72, 33],
    [-52, -8],
    [39, -24],
    [4, 36],
  ])
    glint(c, x, y, 3)
}

function constellation(c: C, swan: boolean) {
  function chain(points: number[], color: string) {
    poly(c, points, color)
    for (let i = 2; i < points.length; i += 2) {
      line(c, points[i - 2], points[i - 1], points[i], points[i + 1], gold)
    }
    for (let i = 0; i < points.length; i += 2) {
      light(c, points[i], points[i + 1], 9, '#fff8ae99')
      glint(c, points[i], points[i + 1], i % 6 ? 2 : 4)
    }
  }
  if (swan) {
    chain([-6, 16, -13, -30, -45, -45, -24, -5, -6, 16], '#abbeff55')
    chain([-12, 13, -41, -10, -66, -6, -34, 16, -12, 13], '#ebc1ff77')
    chain([-52, 11, -24, 15, 5, 4, 28, 11, 17, 27, -21, 31, -52, 11], '#b5f6ff77')
    chain(
      [8, 7, 17, -14, 10, -32, 24, -43, 43, -37, 57, -20, 33, -24, 30, -30, 25, -23, 32, -2, 28, 11],
      '#bae2ff77'
    )
    glint(c, 37, -33, 1)
  } else {
    chain([-44, 25, 45, 25, 29, 34, -26, 34, -44, 25], '#ffc6af55')
    chain([26, -9, 45, -14, 49, 0, 25, 11], '#ffcf9466')
    chain([-31, -14, 32, -14, 24, 11, 12, 24, -15, 24, -27, 10, -31, -14], '#ffabae99')
    for (const x of [-13, 9]) chain([x, -23, x + 5, -34, x - 2, -44], '#ffe59511')
  }
}

const sights = [
  { name: 'Honeycomb, the ringed planet', x: 0.18, y: 0.31, focus: 78, paint: planet },
  { name: 'The Swan', x: 0.5, y: 0.5, focus: 52, paint: (c: C) => constellation(c, true) },
  { name: 'The flying punt', x: 0.82, y: 0.66, focus: 29, paint: punt },
  { name: 'The Great Teacup', x: 0.42, y: 0.94, focus: 65, paint: (c: C) => constellation(c, false) },
]
const distance = (a: Point, b: Point) => Math.hypot((a.x - b.x) * travelX, (a.y - b.y) * travelY)
const closest = (pan: Point) => sights.reduce((a, b) => (distance(a, pan) < distance(b, pan) ? a : b))

function atlas() {
  const w = W + travelX,
    h = H + travelY,
    sky = layer(w, h),
    rand = rng(688)
  gradient(sky, 0, h, '#0e193d', '#1e2052', '#37265b', '#102145')
  for (let i = 0; i < 610; i++) {
    const x = rand(w),
      y = 135 + 0.19 * x + 54 * Math.sin(x / 104)
    const offset = (rand(2) - 1) * rand(118)
    const shade = offset < -15 ? '#23aeb911' : offset < 20 ? '#8b77f118' : '#cd6bac13'
    oval(sky, x, y + offset, 7 + rand(37), 5 + rand(18), shade)
  }
  for (let i = 0; i < 2800; i++) {
    const x = rand(w),
      y = rand(h)
    rect(sky, x, y, 1, 1, ['#91a4ce', '#867bb1', '#f8e5ce', '#779fc6'][i % 4])
    if (i % 31 === 0) glint(sky, x, y, 1, '#d4d6ff')
  }
  const sprites = sights.map((s) => {
    const art = layer(180, 116)
    art.translate(90, 58)
    s.paint(art)
    return art.canvas
  })
  return { sky: sky.canvas, sprites }
}

export function Telescope({ game, input, myId, photo, paused }: GameProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const art = useMemo(atlas, [])
  const drag = useRef<Point & { pan: Point }>()
  const [found, setFound] = useState<string[]>([])
  const canPan = !game.partner || myId === game.host
  const canFocus = !game.partner || myId === game.partner
  const target = closest(game.pan)
  const centred = distance(game.pan, target) < 38
  const sharp = centred && Math.abs(target.focus - game.focus) <= 8
  useEffect(() => {
    if (sharp && !paused && !found.includes(target.name)) {
      setFound([...found, target.name])
      chime([523, 784, 1046], 0.56)
    }
  }, [sharp, paused, target, found])

  // Paint immediately on a focus change so the shutter always captures the current lens.
  useLayoutEffect(() => {
    if (paused) return
    const c = canvas.current!.getContext('2d')!
    let frame = 0,
      last = -100
    function draw(ms: number) {
      frame = requestAnimationFrame(draw)
      if (ms - last < 38) return
      last = ms
      const { pan, focus } = game
      const ox = Math.round(pan.x * travelX),
        oy = Math.round(pan.y * travelY)
      c.drawImage(art.sky, -ox, -oy)
      for (let i = 0; i < 120; i++) {
        const x = ((i * 327) % art.sky.width) - ox,
          y = ((i * 147) % art.sky.height) - oy
        if (x < 0 || y < 0 || x > W || y > H) continue
        glint(c, x, y, 1 + Math.round(1.5 + 1.5 * Math.sin(ms * 0.002 + i)))
      }
      let focused = false
      sights.forEach((s, i) => {
        const x = Math.round(W / 2 + s.x * travelX) - ox
        const y = Math.round(H / 2 + s.y * travelY) - oy
        const near = distance(s, pan) < 38
        const blur = clamp((Math.abs(s.focus - focus) - 8) / 4, near ? 0 : 4, 7)
        if (!blur) focused = true
        light(c, x, y, 72, '#8bdafa50')
        c.save()
        c.globalAlpha = 1 - blur * 0.045
        if (blur) c.filter = 'blur(' + blur + 'px)'
        c.drawImage(art.sprites[i], x - 90, y - 58)
        c.restore()
      })
      const vignette = c.createRadialGradient(W / 2, H / 2, 74, W / 2, H / 2, 205)
      vignette.addColorStop(0, '#090d2d00')
      vignette.addColorStop(1, '#050d28d9')
      c.fillStyle = vignette
      c.fillRect(0, 0, W, H)
      for (const dx of [-1, 1])
        for (const dy of [-1, 1]) {
          const x = W / 2 + (W / 2 - 9) * dx,
            y = H / 2 + (H / 2 - 9) * dy
          line(c, x, y, x - dx * 22, y, gold)
          line(c, x, y, x, y - dy * 14, gold)
          glint(c, x - dx * 5, y - dy * 5, 2, gold)
          if (!focused) {
            const u = W / 2 + 65 * dx,
              v = H / 2 + 48 * dy
            line(c, u, v, u - 9 * dx, v, white)
            line(c, u, v, u, v - 9 * dy, white)
          }
        }
    }
    draw(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [art, paused, game])

  const aim = ({ x, y }: Point) => {
    if (canPan && !paused) input({ pan: { x: clamp(x, 0, 1), y: clamp(y, 0, 1) } })
  }
  const cycle = (step: number) => aim(sights[(sights.indexOf(target) + step + sights.length) % sights.length])
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current
    if (!start) return
    const box = e.currentTarget.getBoundingClientRect()
    const dx = start.x - e.clientX,
      dy = start.y - e.clientY
    const next = {
      x: start.pan.x + (dx * W) / box.width / travelX,
      y: start.pan.y + (dy * H) / box.height / travelY,
    }
    if (e.type === 'pointerup') {
      drag.current = undefined
      if (Math.hypot(dx, dy) < 5) {
        next.x = start.pan.x + (((e.clientX - box.left) / box.width - 0.5) * W) / travelX
        next.y = start.pan.y + (((e.clientY - box.top) / box.height - 0.5) * H) / travelY
      }
      if (distance(next, closest(next)) < 48) return aim(closest(next))
    }
    aim(next)
  }
  const hint = !centred
    ? canPan
      ? 'Centre a glow'
      : 'Your partner is panning'
    : sharp
      ? target.name
      : canFocus
        ? 'Slide focus ' + (game.focus < target.focus ? 'higher' : 'lower')
        : 'Your partner focuses'
  return (
    <>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="game-board"
        aria-label="Telescope sky"
        style={{ cursor: canPan ? 'grab' : 'default' }}
        onPointerDown={(e) => {
          if (!canPan || paused || !e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, pan: game.pan }
        }}
        onPointerMove={move}
        onPointerUp={move}
        onPointerCancel={() => {
          drag.current = undefined
        }}
      />
      <div className="flex gap-2 items-center justify-between my-1">
        {canPan && (
          <button className="key" aria-label="Previous sight" onClick={() => cycle(-1)}>
            <ChevronLeft />
          </button>
        )}
        <div className="flex-1 text-center" aria-live="polite">
          <strong>{hint}</strong>
          <div className="text-sm">
            {found.length} of {sights.length} found ·{' '}
            {canPan ? 'Drag the sky or tap a glow' : 'Your partner pans'}
          </div>
        </div>
        {canPan && (
          <button className="key" aria-label="Next sight" onClick={() => cycle(1)}>
            <ChevronRight />
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-3 items-center justify-center">
        <label className="flex flex-1 items-center gap-2 min-w-[190px]">
          Focus
          <input
            className="flex-1 min-w-0 accent-emerald-800 h-10"
            type="range"
            min={0}
            max={100}
            disabled={paused || !canFocus}
            value={game.focus}
            onChange={(e) => input({ focus: e.currentTarget.valueAsNumber })}
          />
          <output>{game.focus}</output>
        </label>
        <button
          className="action primary px-4"
          disabled={paused || !sharp}
          onClick={() => photo(canvas.current!, target.name + ' · Rooftop Observatory')}
        >
          <Camera size={19} />
          Polaroid
        </button>
      </div>
    </>
  )
}
