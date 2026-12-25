import type { Kit } from '../kit'
import { brickFace, bronze, leadFlat, prism, slope, wesleyBrick } from '../regional/wesleyCourt'
import { elevation, opening, panel, sheet, stroke, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The chapel in the east range of Wesley House, 1930 by Maurice Webb of Sir
// Aston Webb and Son. Historic England 1416617 describes the turrets, the
// canted twelve-light window with three transoms, and the inscribed door.
// https://historicengland.org.uk/listing/the-list/list-entry/1416617
// https://www.cowpergriffith.co.uk/wesley-college/ (upper front, 2017)
const stone = 'portland:#dccfb4',
  worn = 'portland:#b5ab98',
  leads = 'leaded:#74807f',
  slate = 'slate:#a8a9a5',
  oak = '#6e4a2f'
const both = [-1, 1]
// Sill, three transoms and the head of the great window.
export const tiers = [3.55, 5.32, 6.62, 7.86, 8.98]
const shoulder = 9.75,
  ridge = 11.65,
  apse = 9.4

// The trefoil head is cut from a plate, so the glass stays recessed.
function trefoil(k: Kit, x: number, w: number, low: number, high: number, z: number) {
  const r = w / 2,
    h = high - low
  const curve: [number, number][] = [
    [r, low],
    [r * 0.98, low + 0.2 * h],
    [r * 0.78, low + 0.42 * h],
    [r * 0.44, low + 0.46 * h],
    [r * 0.6, low + 0.64 * h],
    [r * 0.42, low + 0.85 * h],
    [0, low + 0.94 * h],
  ]
  for (const s of both)
    for (let i = 1; i < curve.length; i++) {
      const [a, b] = curve[i - 1],
        [c, d] = curve[i]
      const p: Point[] = [
        [x + s * a, b, z],
        [x + s * a, high, z],
        [x + s * c, high, z],
        [x + s * c, d, z],
      ]
      if (s < 0) p.reverse()
      k.tri(p[0], p[1], p[2], stone)
      k.tri(p[0], p[2], p[3], stone)
    }
}

// Lights in one plane of the window. The splayed sides carry blind panels
// and a canopied niche below the single glazed light at the top.
function lights(k: Kit, w: number, n: number, blind: boolean) {
  const edge = 0.1,
    mullion = 0.09
  const pitch = (w - 2 * edge + mullion) / n,
    light = pitch - mullion
  for (const s of both) k.box(s * (w / 2 - edge / 2), 6.27, -0.06, edge, 5.5, 0.22, stone)
  for (let i = 1; i < n; i++) k.box((i - n / 2) * pitch, 6.27, -0.07, mullion, 5.5, 0.2, stone)
  for (let t = 0; t < tiers.length; t++) {
    const outer = !t || t === tiers.length - 1
    k.box(0, tiers[t] + (outer ? (t ? 0.06 : -0.06) : 0), -0.055, w, outer ? 0.16 : 0.1, 0.24, stone)
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch
    for (let t = 1; t < tiers.length; t++) {
      const [a, b] = [tiers[t - 1], tiers[t]]
      const glazed = !blind || t === 4
      panel(k, x, (a + b) / 2, -0.14, light + 0.02, b - a, glazed ? leads : 'portland:#cdbb98', 1, 0.8)
      if (t === 4) trefoil(k, x, light, b - 0.46, b, -0.06)
      if (!blind || t !== 1) continue
      // The empty niche has a small canopy and a pedestal.
      k.box(x, b - 0.24, 0.05, light, 0.26, 0.28, worn)
      for (const s of both) k.cyl(x + s * light * 0.32, b - 0.44, 0.12, 0.05, 0.02, 0.16, worn, 6)
      k.box(x, a + 0.24, 0.04, light * 0.7, 0.44, 0.26, worn)
    }
  }
}

// Pierced cresting between two thin rails, all the way round the bay.
function cresting(k: Kit, w: number) {
  k.box(0, 9.16, 0.02, w + 0.1, 0.14, 0.3, worn)
  const n = Math.max(2, Math.round(w / 0.24))
  panel(k, 0, 9.4, -0.05, w, 0.36, '#6c6457')
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w,
      r = w / n / 2
    for (const s of both) stroke(k, x - s * r, 9.24, x + s * r, 9.56, 0, 0.055, worn)
    k.box(x, 9.62, -0.01, 0.07, 0.12, 0.08, worn, 0, 0, Math.PI / 4)
  }
  k.box(0, 9.565, -0.02, w, 0.05, 0.12, worn)
}

function door(k: Kit, floor: number) {
  const reach = 0.68,
    spring = 2.02,
    top = 2.5
  const arch = (t: number) => spring + (top - spring) * Math.pow(1 - Math.pow(t, 2.6), 0.62)
  panel(k, 0, (top + floor) / 2, -0.2, 2 * reach, top - floor, oak, 0.8, 0.6)
  for (const s of both)
    for (let i = 0; i < 5; i++) k.box(s * 0.33, floor + 0.28 + i * 0.44, -0.19, 0.46, 0.34, 0.04, '#7f5636')
  k.box(0, (top + floor) / 2, -0.18, 0.035, top - floor, 0.05, '#4e3321')
  k.ball(0.09, floor + 1.06, -0.14, 0.035, 0.035, 0.035, 'metal:#b08d4c')
  for (const s of both) {
    k.box(s * 0.92, (3 + floor) / 2, 0.02, 0.2, 3 - floor, 0.24, stone)
    k.box(s * 0.75, (spring + floor) / 2, -0.03, 0.14, spring - floor, 0.24, worn)
    for (let i = 0; i < 6; i++) {
      const a = (reach * i) / 6,
        b = (reach * (i + 1)) / 6
      const p: Point[] = [
        [s * a, arch(i / 6), 0.05],
        [s * b, arch((i + 1) / 6), 0.05],
        [s * b, 2.72, 0.05],
        [s * a, 2.72, 0.05],
      ]
      if (s < 0) p.reverse()
      sheet(k, p[0], p[1], p[2], p[3], stone)
      const [x, y, u, v] = [s * a, arch(i / 6), s * b, arch((i + 1) / 6)]
      k.rod(x, y, 0.06, u, v, 0.06, 0.035, worn, 5)
    }
    k.box(s * 0.76, 2.38, 0.02, 0.15, 0.7, 0.06, stone)
  }
  k.box(0, 2.88, 0.03, 2.04, 0.3, 0.26, stone)
  k.box(0, 3.08, 0.06, 2.2, 0.11, 0.38, worn)
  k.sign(
    0,
    2.88,
    0.164,
    1.92,
    0.17,
    'DISCITE A ME QUIA MITIS SUM ET HUMILIS CORDE',
    'transparent',
    '#5c5346',
    0,
    {
      height: 0.62,
      weight: 500,
      border: false,
      pixelsPerMetre: 420,
    }
  )
  k.box(0, floor - 0.03, 0.16, 2, 0.14, 0.5, worn)
}

type Plan = [number, number][]
function turret(k: Kit, x: number, base: number) {
  const plan = (r: number, c: number): Plan => [
    [-r + c, 0.62],
    [r - c, 0.62],
    [r, 0.62 - c],
    [r, c - 0.62],
    [r - c, -0.62],
    [-r + c, -0.62],
    [-r, c - 0.62],
    [-r, 0.62 - c],
  ]
  k.at(x, 0, -0.62, 0, () => {
    const shaft = plan(0.62, 0.24)
    prism(k, plan(0.7, 0.26), base, 0.75, worn, true)
    prism(k, plan(0.66, 0.25), 0.75, 4.15, stone, true)
    prism(k, shaft, 4.15, 9.1, wesleyBrick)
    prism(k, plan(0.68, 0.26), 9.05, 9.22, worn, true)
    prism(k, plan(0.6, 0.24), 9.2, 10.46, stone)
    prism(k, plan(0.69, 0.27), 10.42, 10.58, worn, true)
    panel(k, 0, 9.86, 0.624, 0.14, 0.6, '#2d2c2a')
    // Eight ogee ribs meet below a crown-shaped finial.
    const rib = [
      [0.56, 10.56],
      [0.6, 10.82],
      [0.53, 11.08],
      [0.36, 11.32],
      [0.17, 11.5],
      [0.07, 11.74],
    ]
    for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) * Math.PI) / 4,
        [c, s] = [Math.cos(t), Math.sin(t)]
      for (let j = 1; j < rib.length; j++) {
        const [r, y] = rib[j - 1],
          [R, Y] = rib[j]
        k.rod(r * c, y, r * s, R * c, Y, R * s, 0.062 - j * 0.004, worn, 5)
      }
    }
    k.cyl(0, 11.82, 0, 0.06, 0.09, 0.26, worn, 8)
    k.cyl(0, 11.96, 0, 0.12, 0.08, 0.05, worn, 8)
    k.cyl(0, 12.1, 0, 0.15, 0.08, 0.24, worn, 8)
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3
      k.box(0.125 * Math.cos(t), 12.25, 0.125 * Math.sin(t), 0.05, 0.09, 0.05, worn, 0, -t)
    }
  })
}

// Court front, read from the north turret to the south one.
function front(k: Kit, w: number, base: number, floor: number) {
  const inner = w / 2 - 1.24
  for (const s of both) turret(k, s * (w / 2 - 0.62), base)
  k.at(0, 0, -0.41, 0, () => {
    panel(k, 0, (3.6 + base) / 2, 0, 2 * inner, 3.6 - base, stone, 0.72, 1)
    k.box(0, 0.32 + base / 2, 0.03, 2 * inner, 0.64 - base, 0.1, worn)
    for (const s of both) {
      const x = (s * (inner + 1.42)) / 2,
        side = inner - 1.42
      panel(k, x, 9.1, 0, side, 0.3, stone)
      k.at(x, 0, 0.02, 0, () => {
        lights(k, side, 1, false)
        cresting(k, side)
      })
    }
    // Brick gable behind the bay, with stone kneelers and a slit cross.
    const peak = 12.05,
      foot = 9.66
    k.tri([-inner, 9, -0.1], [inner, 9, -0.1], [inner, foot, -0.1], wesleyBrick)
    k.tri([-inner, 9, -0.1], [inner, foot, -0.1], [-inner, foot, -0.1], wesleyBrick)
    k.tri([-inner, foot, -0.1], [inner, foot, -0.1], [0, peak - 0.05, -0.1], wesleyBrick)
    k.tri([inner, foot, -0.42], [-inner, foot, -0.42], [0, peak - 0.05, -0.42], wesleyBrick)
    k.box(0, 11.05, -0.09, 0.075, 0.5, 0.03, '#241f1c')
    k.box(0, 11.12, -0.088, 0.34, 0.075, 0.03, '#241f1c')
    for (const s of both) {
      k.box(s * 0.98, 10.62, -0.09, 0.32, 0.26, 0.05, stone)
      k.box(s * 1.5, 9.86, -0.09, 0.3, 0.3, 0.05, stone)
      const angle = Math.atan2(peak - foot, inner)
      k.box(
        (s * inner) / 2,
        (peak + foot) / 2 + 0.03,
        -0.24,
        Math.hypot(inner, peak - foot) + 0.12,
        0.13,
        0.5,
        stone,
        0,
        0,
        -s * angle
      )
      k.box(s * (inner - 0.06), foot + 0.02, -0.22, 0.4, 0.26, 0.5, stone)
    }
    k.box(0, peak + 0.03, -0.24, 0.24, 0.16, 0.48, stone)
    // Splayed stone roof over the bay, against the foot of the gable.
    const deep = 0.78
    sheet(k, [-1.4, 9.5, 0.3], [1.4, 9.5, 0.3], [0.94, 10.42, -0.09], [-0.94, 10.42, -0.09], worn)
    for (const s of both) {
      const p: Point[] = [
        [s * 1.4, 9.5, 0.3],
        [s * 1.7, 9.5, -0.09],
        [s * 0.94, 10.42, -0.09],
      ]
      if (s < 0) p.reverse()
      k.tri(p[0], p[1], p[2], worn)
    }
    // The canted bay runs down through the stone ground floor.
    const plan: Plan = [
      [-1.42, 0],
      [-0.98, deep + 0.03],
      [0.98, deep + 0.03],
      [1.42, 0],
    ]
    for (let i = 0; i < 3; i++) {
      const [a, b] = [plan[i], plan[i + 1]]
      const run = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
        if (i === 1) {
          for (const s of both) panel(k, s * 0.83, (3.5 + base) / 2, 0, 0.32, 3.5 - base, stone, 0.72, 1)
          panel(k, 0, 3.12, 0, run, 0.76, stone)
        } else panel(k, 0, (3.5 + base) / 2, 0, run, 3.5 - base, stone, 0.72, 1)
        k.box(0, 3.42, 0.02, run + 0.06, 0.12, 0.2, worn)
        lights(k, run, i === 1 ? 3 : 1, i !== 1)
        cresting(k, run)
        if (i === 1) {
          door(k, floor)
          // Shield block at the centre of the cresting.
          k.box(0, 9.5, 0.06, 0.52, 0.62, 0.16, stone)
          k.box(0, 9.52, 0.15, 0.3, 0.34, 0.05, worn)
          for (const s of [-1, 0, 1]) k.box(s * 0.19, 9.85, 0.06, 0.13, 0.12, 0.16, stone)
        }
      })
    }
  })
}

const model: BuildingDetail = {
  id: 'w408945080',
  name: 'Wesley House Chapel',
  partOf: 'w408942229',
  // The court is closed to walkers, so stand by the sanctuary in the grounds.
  view: [340, -538.5, 329, -535.8, 5.4],
  mass(k, site) {
    const p = site.points
    elevation(k, site, p[8], p[17], (w, base, grade) => {
      front(k, w, base, grade(0) + 0.02)
      // Shallow lead gutters lie behind the turrets. The slates climb from
      // there to one ridge, hidden from below by the coped gable.
      const deep = 14.32,
        half = w / 2,
        inner = 2.34
      const at = (x: number, y: number, d: number): Point => [x, y, -d]
      slope(
        k,
        slate,
        at(-inner, shoulder, 0.5),
        at(-inner, shoulder, deep),
        at(0, ridge, deep),
        at(0, ridge, 0.5)
      )
      slope(
        k,
        slate,
        at(inner, shoulder, 0.5),
        at(inner, shoulder, deep),
        at(0, ridge, deep),
        at(0, ridge, 0.5)
      )
      for (const s of both)
        slope(
          k,
          leadFlat,
          at(s * inner, shoulder, 0.5),
          at(s * inner, shoulder, deep),
          at(s * half, shoulder - 0.03, deep),
          at(s * half, shoulder - 0.03, 0.5)
        )
      k.box(0, ridge + 0.02, -(deep + 0.5) / 2, 0.24, 0.1, deep - 0.5, 'slate:#7d7f7d')
      k.at(0, 0, -deep, Math.PI, () => {
        panel(k, 0, (apse + shoulder) / 2 - 0.05, 0, w, shoulder - apse + 0.1, wesleyBrick)
        k.tri([-inner, shoulder, 0], [inner, shoulder, 0], [0, ridge, 0], wesleyBrick)
        for (const s of both) {
          const rise = ridge - shoulder
          k.box(
            (s * inner) / 2,
            (ridge + shoulder) / 2 + 0.05,
            -0.1,
            Math.hypot(inner, rise) + 0.1,
            0.1,
            0.32,
            stone,
            0,
            0,
            -s * Math.atan2(rise, inner)
          )
        }
      })
    })
    // The Gutteridge wing and the older east range cover most of the flanks.
    for (const i of [17, 7])
      elevation(k, site, p[i], p[(i + 1) % p.length], (w, base) => {
        brickFace(k, w, base, shoulder)
        k.box(0, shoulder + 0.02, -0.05, w, 0.1, 0.3, stone)
        k.box(0, 6.6, 0.02, w, 0.16, 0.08, stone)
      })
    // The canted east end is little photographed. Its two tall windows are an estimate.
    for (let i = 0; i < 7; i++)
      elevation(k, site, p[i], p[i + 1], (w, base) => {
        const tall = i === 2 || i === 4 ? [opening(0, 1.38, 3.7, 7.5, 0.18)] : []
        brickFace(k, w, base, apse, tall)
        k.box(0, (0.4 + base) / 2, 0.02, w, 0.4 - base, 0.1, worn)
        k.box(0, apse + 0.02, -0.06, w, 0.13, 0.34, stone)
        for (const o of tall) {
          panel(k, o.x, 5.6, -0.16, o.w, 3.8, leads, 1, 0.8)
          for (const s of [-1, 0, 1]) k.box(o.x + s * 0.65, 5.6, -0.08, s ? 0.12 : 0.09, 3.8, 0.2, stone)
          for (const y of [3.7, 5.6, 7.5]) k.box(o.x, y, -0.06, o.w + 0.06, 0.12, 0.24, stone)
        }
        if (i === 5) k.box(0, apse / 2, 0.08, 0.1, apse, 0.12, bronze)
      })
    const top = (i: number): Point => [p[i][0], apse, p[i][1]]
    slope(k, leadFlat, top(0), top(1), top(6), top(7))
    slope(k, leadFlat, top(1), top(2), top(3), top(4), top(5), top(6))
    return true
  },
}
export default model
