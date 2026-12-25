import { ShapeUtils, Vector2 } from 'three'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { stonework } from './emmanuelStone'

// Leonard Stokes’s North Court at Emmanuel, 1910–14. The same parts repeat
// around five wings. Everything here is in wall space, facing +Z.
// Court side: https://www.geograph.org.uk/photo/634079 and /634080
// Street side: https://www.geograph.org.uk/photo/7818482 and /5337125
export const rough = 'setts:#f0f1ea',
  // The same walling beside the traffic, a shade warmer.
  sooty = 'setts:#f0f0e9',
  ashlar = 'portland:#d9c9a8',
  worn = 'portland:#b39d7d',
  tile = 'slate:#b89f88',
  white = '#f1ece0',
  pane = 'glass:#4a545a',
  lead = '#7d8080',
  oak = '#4a3526'
const sootTop = 2.8
const both = [-1, 1]
export type Point = [number, number, number]

/**
 * A flat sheet of any outline, with metre UVs along its level axis and up its slope.
 * A gauge above 1 lays the shared slate scan at the size of small clay tiles.
 */
export function face(k: Kit, ring: Point[], tint: string, gauge = 1) {
  const [a] = ring
  // Newell’s normal copes with a first corner that is nearly straight.
  let nx = 0,
    ny = 0,
    nz = 0
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    nx += (p[1] - q[1]) * (p[2] + q[2])
    ny += (p[2] - q[2]) * (p[0] + q[0])
    nz += (p[0] - q[0]) * (p[1] + q[1])
  })
  const n = Math.hypot(nx, ny, nz),
    flat = Math.hypot(nx, nz)
  if (n < 1e-6) return
  const [ux, uz] = flat < 1e-4 * n ? [1, 0] : [nz / flat, -nx / flat]
  const [vx, vy, vz] = [(ny * uz) / n, (nz * ux - nx * uz) / n, (-ny * ux) / n]
  const uv = ring.map(([x, y, z]): [number, number] => [
    (x - a[0]) * ux + (z - a[2]) * uz,
    (x - a[0]) * vx + (y - a[1]) * vy + (z - a[2]) * vz,
  ])
  const outline = uv.map(([u, v]) => new Vector2(u, v))
  for (const t of ShapeUtils.triangulateShape(outline, [])) {
    const [i, j, l] = t
    const turn = (uv[j][0] - uv[i][0]) * (uv[l][1] - uv[i][1]) - (uv[j][1] - uv[i][1]) * (uv[l][0] - uv[i][0])
    const [b, c] = turn > 0 ? [j, l] : [l, j]
    k.tri(
      ring[i],
      ring[b],
      ring[c],
      tint,
      [i, b, c].map((n): [number, number] => [uv[n][0] * gauge, uv[n][1] * gauge])
    )
  }
}

/** A square-edged coping or board between two points, `w` across and `h` thick. */
export function beam(k: Kit, a: Point, b: Point, w: number, h: number, tint: string) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2]
  const run = Math.hypot(dx, dz)
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(-dz, dx), () =>
    k.box(0, 0, 0, Math.hypot(run, dy), h, w, tint, 0, 0, Math.atan2(dy, run))
  )
}

export type Hole = { x: number; w: number; sill: number; head: number }

function sheet(k: Kit, l: number, r: number, b: number, t: number, z: number, tint: string) {
  if (tint !== sooty) return panel(stonework(k), (l + r) / 2, (b + t) / 2, z, r - l, t - b, tint)
  // Traffic dirt is darkest on the lowest courses and fades below the sills
  // of the upper windows. A detached model keeps the clean stone.
  const soot = (y: number) => (k.scope === 'building' ? 1 : 0.5 + 0.5 * smooth((y - 0.6) / 2.2))
  const fine = stonework(k)
  for (let low = b; low < t - 1e-4; ) {
    const high = low < sootTop ? Math.min(t, low + 0.75) : t
    const [p, q] = [soot(low), soot(high)]
    const [a, c, d, e]: Point[] = [
      [l, low, z],
      [r, low, z],
      [r, high, z],
      [l, high, z],
    ]
    fine.tri(a, c, d, sooty, undefined, [p, p, q])
    fine.tri(a, d, e, sooty, undefined, [p, q, q])
    low = high
  }
}
const smooth = (t: number) => Math.max(0, Math.min(1, t)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, t)))

/** A wall face at depth z with openings cut through it, each lined back to `depth`. */
export function pierced(
  k: Kit,
  left: number,
  right: number,
  base: number,
  top: number,
  z: number,
  tint: string,
  holes: Hole[] = [],
  depth = 0,
  lining = tint
) {
  const inside = holes.filter((o) => o.head > base && o.sill < top).sort((a, b) => a.x - b.x)
  const courses = [base, top, ...inside.flatMap((o) => [o.sill, o.head])]
    .filter((y) => y >= base && y <= top)
    .sort((a, b) => a - b)
  for (let i = 1; i < courses.length; i++) {
    const low = courses[i - 1],
      high = courses[i]
    if (high - low < 1e-4) continue
    let from = left
    const pier = (to: number) => {
      if (to - from > 1e-4) sheet(k, from, to, low, high, z, tint)
    }
    for (const o of inside) {
      if (o.sill >= high - 1e-4 || o.head <= low + 1e-4) continue
      pier(o.x - o.w / 2)
      from = o.x + o.w / 2
    }
    pier(right)
  }
  if (!depth) return
  for (const o of inside) {
    const l = o.x - o.w / 2,
      r = o.x + o.w / 2,
      a = Math.max(o.sill, base),
      b = Math.min(o.head, top),
      d = z - depth
    // Give the narrow returns their own metre UVs. Seen along the wall the
    // default projection would smear one column of the scan over the depth.
    face(
      k,
      [
        [l, a, z],
        [l, a, d],
        [l, b, d],
        [l, b, z],
      ],
      lining
    )
    face(
      k,
      [
        [r, a, d],
        [r, a, z],
        [r, b, z],
        [r, b, d],
      ],
      lining
    )
    if (o.head <= top)
      face(
        k,
        [
          [l, b, z],
          [l, b, d],
          [r, b, d],
          [r, b, z],
        ],
        lining
      )
    if (o.sill >= base)
      face(
        k,
        [
          [l, a, z],
          [r, a, z],
          [r, a + 0.045, d],
          [l, a + 0.045, d],
        ],
        lining
      )
  }
}

/** Leaded lights between stone mullions. `z` is the wall face, `depth` the reveal. */
export function lights(
  k: Kit,
  { x, w, sill, head }: Hole,
  count: number,
  z: number,
  depth: number,
  transom = 0,
  stone = ashlar,
  curtain = 0
) {
  const h = head - sill,
    y = (sill + head) / 2,
    back = z - depth,
    pitch = w / count
  panel(k, x, y, back + 0.004, w, h, pane)
  if (curtain) {
    // A few plain curtains, drawn back to the outer lights.
    for (const s of both)
      if (curtain & (s < 0 ? 1 : 2))
        panel(k, x + s * (w / 2 - pitch * 0.25), y, back + 0.008, pitch * 0.5, h, '#c6bfae')
  }
  for (let i = 0; i < count; i++) panel(k, x + (i + 0.5 - count / 2) * pitch, y, back + 0.016, 0.017, h, lead)
  const split = sill + h * transom
  const rows = (low: number, high: number) => {
    const n = Math.max(1, Math.round((high - low) / 0.235))
    for (let i = 1; i < n; i++) panel(k, x, low + ((high - low) * i) / n, back + 0.014, w, 0.017, lead)
  }
  if (transom) {
    rows(sill, split)
    rows(split, head)
    k.box(x, split, z - depth / 2 - 0.018, w, 0.095, depth - 0.03, stone)
  } else rows(sill, head)
  for (let i = 1; i < count; i++)
    k.box(x + (i - count / 2) * pitch, y, z - depth / 2 - 0.012, 0.096, h, depth - 0.022, stone)
}

/** Weathered label over an opening and a plain sill under it. */
export function hood(k: Kit, x: number, w: number, head: number, z = 0, sill?: number) {
  k.box(x, head + 0.05, z + 0.035, w, 0.1, 0.17, worn)
  k.box(x, head + 0.135, z + 0.085, w + 0.16, 0.08, 0.27, worn)
  if (sill !== undefined) k.box(x, sill - 0.045, z + 0.05, w + 0.06, 0.09, 0.2, worn)
}

type Light = { sill: number; head: number; count: number; transom?: number }
export type Bay = {
  x: number
  w: number
  low: number
  high: number
  /** How far the dressed stone is set back from the rough face. */
  recess: number
  windows: Light[]
  /** Width of one light. */
  light?: number
  hood?: boolean
  ribs?: boolean
}

/** The dressed stone, glazing and mouldings inside one opening of the rough wall. */
export function dressed(k: Kit, bay: Bay, stone = ashlar, seed = 0) {
  const { x, w, low, high, recess, windows, light = 0.44 } = bay
  const holes = windows.map(({ sill, head, count }) => ({ x, w: count * light, sill, head }))
  const depth = 0.17
  pierced(k, x - w / 2, x + w / 2, low, high, -recess, stone, holes, depth)
  windows.forEach((o, i) => {
    const pick = Math.abs(Math.floor(Math.sin(seed * 12.99 + i * 4.7 + x * 3.1) * 43758)) % 7
    lights(k, holes[i], o.count, -recess, depth, o.transom ?? 0, stone, pick < 4 ? pick : 0)
    k.box(x, o.sill - 0.035, 0.012 - recess, holes[i].w + 0.1, 0.07, 0.09, worn)
  })
  if (bay.ribs) {
    // Slim shafts run up both edges of the panel from a stop on the string.
    for (const s of both) {
      const u = x + s * (w / 2 - 0.035)
      k.box(u, (low + high) / 2, 0.012 - recess / 2, 0.055, high - low, recess + 0.055, stone)
      k.box(x + s * (w / 2 - 0.105), (low + high) / 2, 0.02 - recess, 0.034, high - low, 0.07, worn)
      k.box(u - s * 0.02, low + 0.13, 0.026 - recess / 2, 0.14, 0.26, recess + 0.085, worn)
    }
  }
  if (bay.hood) hood(k, x, w + 0.08, high, 0, low)
}

/** One zone of walling with its bays. */
export function zone(
  k: Kit,
  left: number,
  right: number,
  base: number,
  top: number,
  tint: string,
  bays: Bay[],
  seed = 0,
  stone = ashlar
) {
  pierced(
    k,
    left,
    right,
    base,
    top,
    0,
    tint,
    bays.map(({ x, w, low, high }) => ({ x, w, sill: low, head: high })),
    0.3,
    stone
  )
  for (const bay of bays) dressed(k, bay, stone, seed)
}

/** Projecting string with a weathered top, cut to the length of its wall. */
export function string(k: Kit, x: number, w: number, y: number, out = 0.1, h = 0.13) {
  k.box(x, y, out / 2 - 0.05, w, h, out + 0.1, worn)
  k.box(x, y + h / 2 + 0.02, out / 2 - 0.07, w, 0.05, out + 0.03, ashlar)
}

export function parapet(k: Kit, x: number, w: number, from: number, top: number) {
  k.box(x, (from + top - 0.09) / 2, -0.17, w, top - 0.09 - from, 0.36, ashlar)
  k.box(x, top - 0.045, -0.17, w, 0.09, 0.47, worn)
}

export function pipe(k: Kit, x: number, base: number, top: number, tint: string, z = 0.1, hopper = 0.3) {
  k.rod(x, base, z, x, top - 0.1, z, 0.052, tint, 8)
  for (let y = base + 1.35; y < top - 0.7; y += 1.9) k.cyl(x, y, z, 0.075, 0.075, 0.09, tint, 8)
  k.cyl(x, base + 0.1, z, 0.075, 0.075, 0.2, tint, 8)
  k.box(x, top, z + 0.02, hopper, hopper * 0.95, hopper * 0.8, tint)
  k.box(x, top + hopper * 0.52, z + 0.02, hopper + 0.09, 0.07, hopper * 0.8 + 0.09, tint)
  k.cyl(x, top - hopper * 0.72, z, hopper * 0.42, 0.055, hopper * 0.5, tint, 4, 0, Math.PI / 4)
}

// The staircase towers are canted in front of the wall. All seven share one
// plan. The survey draws them a little narrower than the photographs do.
export const tower = { out: 0.95, half: 1.12, foot: 1.58 }
type Tower = {
  /** Foot of the walls, level of the door sill, and top of the coping. */
  base: number
  step: number
  top: number
  /** Where rough stone gives way to the ashlar head. */
  dress: number
  /** The west range has one more storey and an extra small window. */
  attic: boolean
}
export function stairTower(k: Kit, { base, step, top, dress, attic }: Tower) {
  const { out, half, foot } = tower
  const strip = attic ? 8.45 : 8.36
  const crown = attic ? 9.5 : 8.55
  const run = Math.hypot(foot - half, out)
  const door = 0.71,
    lintel = step + 2.12
  k.at(0, 0, out, 0, () => {
    // Doorway and dressed ground storey.
    pierced(k, -half, half, base, 3.5, 0, ashlar, [{ x: 0, w: 2 * door, sill: base, head: lintel }], 0.44)
    k.box(0, step - 0.17, -0.1, 2 * door + 0.02, 0.36, 0.74, 'stone:#a99c88')
    k.box(0, (step + lintel) / 2, -0.46, 2 * door, lintel - step, 0.06, oak)
    for (const s of both) {
      const u = s * door * 0.5
      k.box(u, step + 0.12, -0.42, door - 0.05, 0.23, 0.035, 'metal:#8a8781')
      for (const [y, h] of [
        [step + 0.98, 0.42],
        [step + 1.47, 0.42],
      ])
        k.box(u, y, -0.424, door - 0.24, h, 0.022, 'glass:#3b4247')
      k.box(s * 0.045, step + 1.05, -0.4, 0.028, 0.32, 0.05, 'metal:#9c9689')
      k.box(s * (door - 0.035), (step + lintel) / 2, -0.4, 0.07, lintel - step, 0.09, oak)
    }
    k.box(0, step + 1.86, -0.415, 2 * door, 0.09, 0.07, oak)
    k.box(0, step + 1.23, -0.41, 0.03, 1.2, 0.05, '#33241a')
    archHood(k, lintel)
    // The upper lights share one recessed panel under a square label.
    const panelBay: Bay = {
      x: 0,
      w: 1.2,
      low: 3.72,
      high: strip,
      recess: 0.1,
      light: 0.47,
      windows: [
        { sill: 3.86, head: 4.86, count: 2 },
        { sill: 6.5, head: 8.25, count: 2, transom: 0.52 },
      ],
      ribs: true,
    }
    const openings = [panelBay].map(({ x, w, low, high }) => ({ x, w, sill: low, head: high }))
    pierced(k, -half, half, 3.5, dress, 0, rough, openings, 0.3, ashlar)
    if (crown > dress) pierced(k, -half, half, dress, crown, 0, ashlar, openings, 0.3)
    dressed(k, panelBay, ashlar, 3)
    hood(k, 0, 1.32, strip, 0, 3.72)
    if (attic) {
      const small: Bay = {
        x: 0,
        w: 1.14,
        low: 9.62,
        high: 10.62,
        recess: 0.03,
        light: 0.47,
        windows: [{ sill: 9.68, head: 10.52, count: 2 }],
        hood: true,
      }
      zone(k, -half, half, crown, top - 0.09, ashlar, [small], 5)
    } else pierced(k, -half, half, crown, top - 0.09, 0, ashlar)
    trims(k, 2 * half, door)
  })
  for (const s of both) {
    const mid = (s * (foot + half)) / 2
    k.at(mid, 0, out / 2, Math.atan2(s * out, foot - half), () => {
      const l = -run / 2,
        r = run / 2
      pierced(k, l, r, base, 3.5, 0, attic ? ashlar : rough)
      pierced(k, l, r, 3.5, dress, 0, rough)
      pierced(k, l, r, dress, top - 0.09, 0, ashlar)
      trims(k, run)
    })
  }
  function trims(k: Kit, w: number, gap = 0) {
    // Stop the plinth at the jambs of the doorway.
    for (const s of gap ? both : [0]) {
      const run = gap ? w / 2 + 0.03 - gap : w + 0.06,
        x = s * (gap + run / 2)
      k.box(x, (base + 0.92) / 2, 0.02, run, 0.92 - base, 0.09, ashlar)
      k.box(x, 0.94, 0.012, run - 0.01, 0.05, 0.07, worn)
    }
    string(k, 0, w + 0.12, 3.57, 0.09, 0.12)
    if (!attic) string(k, 0, w + 0.12, crown, 0.11, 0.12)
    k.box(0, top - 0.045, -0.08, w + 0.1, 0.09, 0.32, worn)
  }
  // Close the head over the roof behind the parapet.
  const lid = top - 0.1
  face(
    k,
    [
      [-foot, lid, 0],
      [-half, lid, out],
      [half, lid, out],
      [foot, lid, 0],
    ],
    'metal:#8b8d8b'
  )
  const low = attic ? 8.9 : 6.3
  k.box(0, (low + lid) / 2, -0.7, 2 * foot, lid - low, 1.4, ashlar)
  for (const s of both) k.box(s * (foot - 0.12), top - 0.045, -0.7, 0.34, 0.09, 1.48, worn)
  k.box(0, top - 0.045, -1.34, 2 * foot, 0.09, 0.2, worn)
}

// A broad segmental hood on consoles. It carries on as a flat shelf at each
// side, so it is wider than the tower’s front face.
function archHood(k: Kit, lintel: number) {
  const a = 0.9,
    rise = 0.56,
    spring = lintel + 0.34,
    n = 12
  const at = (i: number, r: number): [number, number] => {
    const t = (Math.PI * i) / n
    return [-(a + r) * Math.cos(t), spring + (rise + r) * Math.sin(t)]
  }
  // Carved tympanum above the lintel, slightly in the shade of the hood.
  const jamb = a - 0.05
  const bow: Point[] = [[-jamb, lintel + 0.02, 0.012]]
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i, -0.05)
    bow.push([x, y, 0.012])
  }
  bow.push([jamb, lintel + 0.02, 0.012])
  face(k, bow.reverse(), 'portland:#cbb48d')
  k.box(0, lintel + 0.055, 0.02, 2 * a, 0.09, 0.07, worn)
  k.cyl(0, spring + 0.17, 0.02, 0.2, 0.2, 0.04, ashlar, 16, Math.PI / 2)
  k.cyl(0, spring + 0.17, 0.034, 0.14, 0.14, 0.04, worn, 16, Math.PI / 2)
  for (let i = 0; i < n; i++) {
    for (const [r, thick, depth, tint] of [
      [0.06, 0.13, 0.6, worn],
      [0.155, 0.07, 0.7, 'portland:#cdbb9a'],
    ] as const) {
      const [x, y] = at(i, r),
        [u, v] = at(i + 1, r)
      k.box(
        (x + u) / 2,
        (y + v) / 2,
        depth / 2 - 0.02,
        Math.hypot(u - x, v - y) + thick * 0.28,
        thick,
        depth,
        tint,
        0,
        0,
        Math.atan2(v - y, u - x)
      )
    }
  }
  for (const s of both) {
    k.box(s * 1.12, spring + 0.01, 0.28, 0.5, 0.12, 0.62, worn)
    k.box(s * 1.14, spring + 0.09, 0.32, 0.56, 0.055, 0.72, 'portland:#cdbb9a')
    k.box(s * 0.98, spring - 0.15, 0.22, 0.26, 0.21, 0.46, worn)
    k.cyl(s * 0.98, spring - 0.25, 0.33, 0.12, 0.12, 0.27, worn, 10, 0, 0, Math.PI / 2)
    k.cyl(s * 0.98, spring - 0.34, 0.14, 0.09, 0.09, 0.25, worn, 10, 0, 0, Math.PI / 2)
  }
}

/** White canted dormer with an open swan-neck pediment, standing just behind the parapet at y = 0. */
export function dormer(k: Kit, x: number, y: number, reach: number) {
  k.at(x, y, -0.62, 0, () => {
    const w = 0.86,
      cant = 0.36,
      head = 1.02
    const glaze = (u: number, count: number, width: number) => {
      const pitch = width / count
      panel(k, u, 0.55, 0.015, width, 0.86, pane)
      for (let i = 0; i <= count; i++) {
        const v = u + (i - count / 2) * pitch
        k.box(v, 0.55, 0.03, 0.075, 0.95, 0.075, white)
        if (i < count) panel(k, v + pitch / 2, 0.55, 0.024, 0.017, 0.86, lead)
      }
      for (const v of [0.33, 0.55, 0.77]) panel(k, u, v, 0.022, width, 0.015, lead)
      k.box(u, 0.06, 0.04, width + 0.09, 0.13, 0.11, white)
      k.box(u, head, 0.045, width + 0.1, 0.12, 0.12, white)
    }
    glaze(0, 3, 2 * w - 0.08)
    for (const s of both)
      k.at(s * (w + cant / 2), 0, -cant / 2, (s * Math.PI) / 4, () => glaze(0, 1, cant * Math.SQRT2 - 0.06))
    // Tiled cheeks run back into the slope.
    k.box(0, 0.38, -cant - reach / 2, 2 * (w + cant) - 0.05, 1.3, reach, tile)
    // The curve springs from the wide eaves, dips and rises to two scrolls.
    const curve: Point[] = [
      [1.62, 0.96, -0.74],
      [1.24, 1.09, -0.36],
      [0.9, 1.18, 0.05],
      [0.7, 1.3, 0.1],
      [0.55, 1.5, 0.1],
      [0.42, 1.7, 0.1],
      [0.3, 1.78, 0.1],
      [0.18, 1.72, 0.1],
      [0.15, 1.6, 0.1],
    ]
    const z = 0.075
    face(
      k,
      [
        [-0.9, 1.04, z],
        [0.9, 1.04, z],
        ...curve.slice(2).map(([u, v]): Point => [u, v, z]),
        [0, 1.42, z],
        ...curve
          .slice(2)
          .reverse()
          .map(([u, v]): Point => [-u, v, z]),
      ],
      white
    )
    for (const s of both) {
      for (let i = 1; i < curve.length; i++) {
        const [a, b, c] = curve[i - 1],
          [d, e, f] = curve[i]
        k.rod(s * a, b, c, s * d, e, f, i < 3 ? 0.062 : 0.055, white, 6)
        if (i > 6) continue
        const back = -cant - reach
        const slope: Point[] = [
          [s * a, b + 0.03, c],
          [s * d, e + 0.03, f],
          [s * d, e + 0.03, back],
          [s * a, b + 0.03, back],
        ]
        face(k, s < 0 ? slope : slope.reverse(), i < 3 ? tile : 'metal:#8f908c')
      }
      k.cyl(s * 0.235, 1.625, 0.08, 0.1, 0.1, 0.13, white, 10, Math.PI / 2)
      // Soffits close the eaves over the canted lights.
      face(
        k,
        [
          [s * 0.9, 1.05, 0.05],
          [s * 1.62, 0.95, -0.74],
          [s * 1.2, 1, -cant - 0.4],
          [s * 0.86, 1.04, -0.1],
        ],
        white
      )
    }
  })
}

/** Ashlar chimney with a moulded cap and a row of low pots. x runs along the ridge. */
export function stack(k: Kit, w: number, d: number, base: number, top: number) {
  const neck = top - 0.92
  k.box(0, (base + neck) / 2, 0, w, neck - base, d, ashlar)
  k.box(0, neck + 0.06, 0, w + 0.2, 0.12, d + 0.2, worn)
  k.box(0, neck + 0.17, 0, w + 0.38, 0.11, d + 0.38, worn)
  k.box(0, neck + 0.26, 0, w + 0.16, 0.08, d + 0.16, ashlar)
  k.box(0, neck + 0.53, 0, w - 0.02, 0.5, d - 0.02, ashlar)
  k.box(0, top - 0.09, 0, w + 0.13, 0.1, d + 0.13, worn)
  k.box(0, top - 0.02, 0, w - 0.05, 0.06, d - 0.05, worn)
  const along = w > d,
    span = Math.max(w, d),
    n = Math.max(2, Math.round(span / 0.44))
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * (span - 0.12)
    k.cyl(along ? u : 0, top + 0.09, along ? 0 : u, 0.13, 0.15, 0.2, '#a8694e', 8)
  }
}

/** Square pier with the ribbed bud from the head of the lawn steps. */
export function finialPier(k: Kit, x: number, z: number, yaw: number) {
  const pale = 'portland:#e2dccd'
  k.at(x, 0, z, yaw, () => {
    k.box(0, 0.36, 0, 0.56, 0.9, 0.56, pale)
    k.box(0, 0.85, 0, 0.64, 0.12, 0.64, 'portland:#c2b7a1')
    k.box(0, 0.95, 0, 0.42, 0.09, 0.42, pale)
    const bud = 'portland:#c9bea8',
      rib = 'portland:#d8cebb'
    k.cyl(0, 1.05, 0, 0.21, 0.13, 0.12, bud, 10)
    k.cyl(0, 1.19, 0, 0.235, 0.21, 0.16, bud, 10)
    k.cyl(0, 1.36, 0, 0.17, 0.235, 0.18, bud, 10)
    k.cyl(0, 1.52, 0, 0.05, 0.17, 0.15, bud, 10)
    // Raised ribs close towards the tip.
    for (let i = 0; i < 10; i++) {
      const t = ((i + 0.5) * Math.PI) / 5,
        at = (r: number, y: number): Point => [r * Math.cos(t), y, r * Math.sin(t)]
      k.rod(...at(0.21, 1.1), ...at(0.232, 1.27), 0.022, rib, 4)
      k.rod(...at(0.232, 1.27), ...at(0.05, 1.6), 0.02, rib, 4)
    }
  })
}
