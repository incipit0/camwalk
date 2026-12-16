import { useEffect, useRef } from 'react'
import { clamp, coats } from '@camwalk/shared'
import { visitor } from '../art/avatars'
import { type C, crown, duck, flowers, glint, layer, line, oval, poly, rect, rng } from '../art/pixel'
import { chime } from '../sound'
import type { GameProps } from './types'

const bridges = [
  { at: 20, lane: 0.52 },
  { at: 60, lane: -0.52 },
]
const flock = [
  [3, -0.48],
  [6, -0.75],
  [11, 0.15],
  [33, 0.57],
  [37, 0.79],
  [46, -0.28],
  [53, 0.36],
  [74, -0.42],
  [81, 0.8],
  [89, 0.24],
  [92, -0.58],
]
const ink = '#4c302c',
  rim = '#ffd380',
  current = '#beebca'

// Cache the banks as one long strip. The pole strokes move a window along it.
function river() {
  const c = layer(360, 580),
    rand = rng(138)
  rect(c, 0, 0, 360, 580, '#47a398')
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) {
      c.translate(360, 0)
      c.scale(-1, 1)
    }
    for (let y = 0; y < 580; y++) {
      const edge = 52 + Math.round(Math.sin(y / 32 + side) * 7 + Math.cos(y / 11) * 3)
      rect(c, 0, y, edge + 23, 1, '#40958c')
      rect(c, 0, y, edge + 8, 1, '#2f8178')
      rect(c, 0, y, edge + 3, 1, '#384e38')
      rect(c, 0, y, edge, 1, '#b77a4a')
      rect(c, 0, y, edge - 4, 1, '#e7bf7b')
      rect(c, 0, y, edge - 7, 1, '#91b44a')
      rect(c, 0, y, edge - 15, 1, '#739541')
      if (y % 4 === 0) rect(c, edge - 5, y, 7, 1, '#83573d')
    }
    for (let i = 0; i < 130; i++) {
      const x = rand(39),
        y = rand(580)
      rect(c, x, y, 3, 2, '#b9d257')
      if (i % 6 === 0) flowers(c, x, y, 9, 12, 10)
    }
    for (let y = 8; y < 620; y += 21 + rand(38)) {
      const r = 14 + rand(16),
        x = rand(21)
      oval(c, x + 8, y + 7, r, r * 0.8, '#29533755')
      crown(c, x, y, r, Math.floor(rand(3)))
    }
    c.restore()
  }
  for (let i = 0; i < 1300; i++) {
    const x = 69 + rand(222),
      y = rand(580)
    rect(c, x, y, 1 + rand(9), 1, ['#328f8a', '#62ba9d', '#83c9a7'][i % 3])
  }
  for (let i = 0; i < 66; i++) {
    const x = i % 2 ? 72 + rand(15) : 288 - rand(15),
      y = rand(580)
    oval(c, x, y, 5, 3, '#2a7864')
    oval(c, x, y - 1, 5, 2, '#7fa846')
    rect(c, x - 2, y - 3, 4, 1, '#bada5d')
    if (i % 4 === 1) flowers(c, x, y - 6, 3, 1, 1)
  }
  // The return landing.
  rect(c, 28, 18, 110, 25, '#75452f')
  for (let i = 0; i < 15; i++) {
    rect(c, 31 + 7 * i, 18, 6, 21, '#b37140')
    rect(c, 31 + 7 * i, 18, 1, 21, rim)
  }
  for (let x = 42; x < 140; x += 30) {
    rect(c, x, 27, 6, 16, ink)
    oval(c, x + 3, 27, 3, 2, rim)
  }
  return c.canvas
}

function bridge(lane: number) {
  const c = layer(360, 72),
    center = 180 + Math.round(lane * 98)
  const rand = rng(415)
  for (let x = 28; x < 332; x++) {
    const ratio = (x - center) / 60
    const arch = Math.round(Math.sqrt(Math.max(0, 1 - ratio * ratio)) * 37)
    const top = 4 + Math.round(10 * ((x - 180) / 150) ** 2)
    const band = top + 17,
      foot = 69 - arch
    rect(c, x, top, 1, foot - top + 3, '#583e39')
    rect(c, x, top, 1, 15, '#eac389')
    rect(c, x, top + 1, 1, 2, '#fff2b5')
    rect(c, x, top + 5, 1, 7, '#bd8754')
    if (x % 9 === 0) rect(c, x, top + 5, 1, 7, '#9e6542')
    rect(c, x, top + 13, 1, 2, '#ffda93')
    rect(c, x, band, 1, foot - band, '#c8905f')
    for (let y = band; y < foot - 5; y++) {
      if (y % 6 === 0 || (x + Math.floor(y / 6) * 5) % 10 === 0) rect(c, x, y, 1, 1, '#ad714c')
      else if (rand() > 0.89) rect(c, x, y, 1, 1, '#d89c65')
    }
    if (Math.abs(ratio) < 1.12) {
      const angle = Math.acos(clamp(ratio, -1, 1))
      rect(c, x, foot - 6, 1, 6, (angle * 6) % 1 < 0.11 ? '#91593b' : '#f3c37d')
      rect(c, x, foot - 1, 1, 1, '#9e603c')
    }
  }
  for (const side of [-1, 1]) {
    const x = center + side * 68
    rect(c, x - 6, 15, 13, 56, ink)
    rect(c, x - 5, 16, 10, 53, '#da9658')
    rect(c, x - 5, 16, 4, 53, '#eed097')
    for (let y = 22; y < 70; y += 9) rect(c, x - 5, y, 11, 1, '#b3774e')
    rect(c, x - 7, 12, 15, 5, '#ffdf9f')
    rect(c, x - 7, 16, 15, 2, '#945636')
    oval(c, x, 9, 5, 5, '#8b553f')
    oval(c, x, 8, 5, 5, '#f5b963')
    rect(c, x - 3, 5, 3, 2, '#ffefba')
    for (let i = 0; i < 9; i++) {
      const u = x + side * (12 + rand(21))
      rect(c, u, 25, 2, rand(23), '#44713c')
      flowers(c, u, 20, 5, 6, 5)
    }
  }
  poly(c, [center - 6, 18, center + 6, 18, center + 3, 29, center - 3, 29], ink)
  poly(c, [center - 5, 18, center + 5, 18, center + 2, 28, center - 2, 28], rim)
  glint(c, center, 22, 2, '#bf6c39')
  return c.canvas
}

function crew(c: C, { game, players }: GameProps) {
  const host = players.find((p) => p.id === game.host)
  const passenger = players.find((p) => p.id === game.partner)
  const slot = host?.slot ?? 0
  const botCoat = host?.coat === coats.Lagoon ? coats.Rose : coats.Lagoon
  c.clearRect(0, 0, 56, 44)
  visitor(c, 14, 41, host?.coat ?? coats.Rose, slot, 1, 0)
  visitor(c, 42, 41, passenger?.coat ?? botCoat, passenger?.slot ?? 1 - slot, -1, 0)
}

function punt(c: C, pair: HTMLCanvasElement, x: number, t: number, stroke: number) {
  c.save()
  c.translate(Math.round(x), 117 + Math.round(Math.sin(t * 2)))
  oval(c, 1, 4, 18, 38, '#17575b77')
  const sweep = Math.sin(stroke * Math.PI)
  for (const s of [-1, 1]) {
    line(c, s * 14, -27, s * 23, 17 + sweep * 11, '#84d5ae')
    line(c, s * 16, 11, s * 23, 35 + sweep * 13, current)
  }
  poly(c, [-15, -30, -12, -37, 12, -37, 15, -30, 15, 32, 12, 37, -12, 37, -15, 32], ink)
  rect(c, -13, -32, 27, 64, '#bb723d')
  for (let v = -30; v < 32; v += 5) {
    rect(c, -11, v, 23, 1, '#8d492c')
    rect(c, -11, v + 2, 23, 1, '#e9a351')
  }
  for (const s of [-1, 1]) rect(c, s * 13, -31, 1, 62, rim)
  for (const v of [-35, -8, 14, 30]) {
    rect(c, -12, v, 25, 5, ink)
    rect(c, -12, v, 25, 3, '#efb961')
    rect(c, -11, v, 23, 1, rim)
  }
  c.drawImage(pair, 28, 0, 28, 44, -10, -34, 19, 30)
  c.drawImage(pair, 0, 0, 28, 44, -11 + Math.round(sweep * 2), -8, 19, 30)
  const dy = stroke * 38
  line(c, 0, 7 - dy * 0.35, 23, dy - 2, ink, 3)
  line(c, 0, 7 - dy * 0.35, 23, dy - 2, rim)
  rect(c, 6, 5, 3, 3, '#ffcd8f')
  oval(c, 24, dy, 3 + sweep * 3, 1, current)
  c.restore()
}

function crossing(progress: number, lane: number) {
  let offset = lane
  for (const gate of bridges) {
    const ease = clamp(2 - Math.abs(progress - gate.at) / 5, 0, 1)
    offset += ease * (clamp(lane, gate.lane - 0.38, gate.lane + 0.38) - lane)
  }
  return offset
}

function animate(canvas: HTMLCanvasElement, read: () => GameProps) {
  const c = canvas.getContext('2d')!
  c.imageSmoothingEnabled = false
  const strip = river(),
    pair = layer(56, 44),
    spans = bridges.map((g) => bridge(g.lane))
  let { progress, lane } = read().game
  let prev = performance.now(),
    last = progress,
    beat = 1,
    frame = 0,
    t = 0
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    const dt = Math.min(0.09, (now - prev) / 1000)
    prev = now
    const props = read()
    const { game, paused } = props
    if (paused) return
    t += dt
    if (game.progress !== last) {
      if (game.progress === 0) progress = 0
      if (game.progress === 100) chime([440, 554, 659, 880])
      else if (bridges.some((g) => g.at === game.progress)) chime([587, 784])
      last = game.progress
      beat = 0
    }
    beat = Math.min(1, beat + dt * 1.7)
    progress += (game.progress - progress) * (1 - Math.exp(-dt * 6))
    lane += (game.lane - lane) * (1 - Math.exp(-dt * 10))
    const boatX = 180 + 98 * crossing(progress, lane),
      scroll = Math.round(progress * 4)
    c.drawImage(strip, 0, scroll - 400)
    for (let i = 0; i < 36; i++) {
      const phase = i * 167,
        x = 80 + ((i * 127) % 200),
        y = (phase + scroll) % 180
      const shimmer = Math.sin(t * 2 + phase)
      rect(c, x + shimmer * 3, y, 7 + shimmer * 3, 1, '#a4dfbf')
      if (shimmer > 0.95) glint(c, x, y, 1)
    }
    for (const [at, path] of flock) {
      const y = 117 + scroll - at * 4 + Math.sin(t * 2 + at)
      if (y < 0 || y > 193) continue
      const x = 180 + path * 98 + Math.sin(t + at) * 5
      const near = clamp((53 - Math.abs(y - 117)) / 14, 0, 1)
      const shift = near * Math.max(0, 32 - Math.abs(x - boatX))
      const side = x < boatX ? -1 : 1
      duck(c, x + side * shift, y, side)
      if (shift > 5) glint(c, x + side * shift, y - 17, 2, '#fff797')
    }
    for (const { at, lane } of bridges) {
      const y = 148 + scroll - at * 4
      if (y < 0 || y > 265) continue
      rect(c, 50, y - 39, 260, 43, '#14384a45')
      for (const side of [-1, 1]) {
        const x = 180 + lane * 98 + side * 43
        oval(c, x, y + 8, 4, 2, '#326b6d')
        oval(c, x, y + 4, 3, 4, '#ee713e')
        rect(c, x - 3, y + 4, 7, 2, rim)
      }
    }
    crew(pair, props)
    punt(c, pair.canvas, boatX, t, beat)
    bridges.forEach(({ at }, i) => {
      const y = 148 + scroll - at * 4
      if (y < 0 || y > 260) return
      c.globalAlpha = 1 - 0.54 * clamp((77 - Math.abs(y - 153)) / 35, 0, 1)
      c.drawImage(spans[i], 0, y - 72)
      c.globalAlpha = 1
    })
    if (game.progress === 100) {
      for (let i = 0; i < 42; i++) {
        const x = (i * 37 + Math.sin(t * 3 + i) * 12 + 360) % 360,
          y = (i * 121 + t * 26) % 180
        glint(c, x, y, i % 3 === 1 ? 2 : 1, [rim, '#fffcc1', '#ff97a5'][i % 3])
      }
    }
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}

export function Punting(props: GameProps) {
  const { game, input, myId, paused } = props
  const board = useRef<HTMLCanvasElement>(null)
  const latest = useRef(props)
  latest.current = props
  const solo = !game.partner,
    pole = solo || game.host === myId,
    steer = solo ? !game.bot : game.partner === myId
  const done = game.progress === 100
  const next = bridges.find((g) => g.at > game.progress && g.at - game.progress <= 12)
  const missed = Math.abs(crossing(game.progress, game.lane) - game.lane) > 0.01
  const near = flock.some(([at, path]) => Math.abs(at - game.progress) < 6 && Math.abs(path - game.lane) < 0.33)
  const message = done
    ? 'Home again! The ducks applaud.'
    : missed
      ? 'The current guides you under the arch.'
      : bridges.some((g) => Math.abs(g.at - game.progress) <= 4)
        ? 'A perfect glide under the bridge!'
        : next
          ? `Aim for the orange buoys on the ${next.lane > 0 ? 'right' : 'left'}.`
          : near
            ? 'After you, says the duck.'
            : 'A quiet stretch of the Cam.'

  useEffect(() => animate(board.current!, () => latest.current), [])
  function turn(dir: number) {
    input({ lane: clamp(game.lane + dir * 0.2, -1, 1) })
  }
  useEffect(() => {
    if (paused) return
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target instanceof HTMLElement &&
          (e.target.matches('input,textarea,select') || e.target.isContentEditable))
      )
        return
      if (e.code === 'Space' && pole) {
        e.preventDefault()
        if (!e.repeat) input({ pole: true })
      }
      if (!steer || done) return
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        e.preventDefault()
        turn(e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <>
      <canvas
        ref={board}
        className="game-board"
        style={{ imageRendering: 'pixelated' }}
        width={360}
        height={180}
        aria-label="Your punt on the River Cam"
      />
      <div className="flex justify-between items-center gap-2 my-2 font-bold">
        <span aria-live="polite">{message}</span>
        <span>{game.progress}%</span>
      </div>
      <div className="flex flex-wrap justify-center items-center gap-2">
        {steer && !done && (
          <button className="key" aria-label="Steer left" onClick={() => turn(-1)}>
            ← A
          </button>
        )}
        {pole && (
          <button className="key" onClick={() => input({ pole: true })}>
            {done ? 'Another trip' : 'Pole · Space'}
          </button>
        )}
        {steer && !done && (
          <button className="key" aria-label="Steer right" onClick={() => turn(1)}>
            D →
          </button>
        )}
        {solo && (
          <button className="key" aria-pressed={game.bot} onClick={() => input({ bot: !game.bot })}>
            Auto-steer {game.bot ? 'on' : 'off'}
          </button>
        )}
      </div>
      <p className="mt-2 text-sm text-center">
        {solo
          ? game.bot
            ? 'Tap Space to pole. Your partner steers.'
            : 'Tap Space to pole and A or D to steer.'
          : pole
            ? 'You pole with Space. Your partner steers.'
            : 'You steer with A and D. Your partner poles.'}
      </p>
    </>
  )
}
