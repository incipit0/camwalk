import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  along,
  block,
  coping,
  cornice,
  course,
  court,
  downpipe,
  dress,
  edge,
  gableBack,
  lower,
  oldTile,
  pitch,
  ridge,
  sheet,
  up,
  weathered,
  windowWall,
  type Light,
} from '../regional/magdaleneCourt'
import type { BuildingDetail } from './types'

// The Chapel of the late fifteenth century, restored by Buckler in 1847–51.
// The west gable was rebuilt in 1876 with a niche for the patron saint. The
// north side is only known from the plan and repeats the courtyard windows.
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// https://commons.wikimedia.org/wiki/File:Magdalene_College_First_Court,_Cambridge,_UK_-_Diliff.jpg
// https://www.geograph.org.uk/photo/492487
// https://www.geograph.org.uk/photo/5894165
const eaves = 7.4,
  top = 11.75
const sides = [-1, 1]
const dark = 'stock:#a89c9e',
  honey = 'portland:#c9b99b'

const window = (x: number, w = 1.5, lights = 3): Light => ({
  x,
  sill: 2.35,
  w,
  h: 3.55,
  lights,
  arch: { rise: 0.92, crown: 0.42 },
  hood: 'brick',
  jamb: 0.3,
  splay: 0.38,
  fall: 0.42,
  tracery: true,
  bare: true,
  tone: honey,
  ground: 'glass:#2d3338',
})

function side(k: Kit, w: number, base: number, centres: number[], pipes: number[], patch: number) {
  const level: Vec2[] = [
    [0, eaves],
    [w, eaves],
  ]
  // The older, redder brick survives beside the west buttress.
  const old = (from: number, to: number) =>
    windowWall(
      k,
      to - from,
      base,
      [
        [0, eaves],
        [to - from, eaves],
      ],
      court,
      []
    )
  if (patch) old(0, patch)
  k.at(patch, 0, 0, 0, () =>
    windowWall(
      k,
      w - patch,
      base,
      level.map(([x, y]): Vec2 => [Math.min(x, w - patch), y]),
      dark,
      centres.map((x) => window(x - patch))
    )
  )
  course(k, w, (base + 0.58) / 2, 0.58 - base, 0.05, dark)
  course(k, w, 0.62, 0.09, 0.085, 'portland:#e6dccd')
  course(k, w, 0.69, 0.05, 0.04, dress)
  cornice(k, eaves, 0, w, '#57504a')
  for (const x of pipes) downpipe(k, x, 0.05, eaves - 0.1, '#4c4842')
}

// The buttress of brick with stone corners, in two stages.
function buttress(k: Kit, w: number, base: number) {
  const back = -1.1
  const stage = (l: number, r: number, front: number, low: number, high: number) => {
    block(k, l, r, back, front, low, high, court)
    for (const s of sides) {
      const x = s < 0 ? l : r
      const n = Math.round((high - low) / 0.33),
        h = (high - low) / n
      for (let i = 0; i < n; i++) {
        const long = i % 2 ? 0.2 : 0.38
        k.box(
          x - (s * long) / 2 + s * 0.012,
          low + h * (i + 0.5),
          front - 0.12,
          long,
          h - 0.015,
          0.27,
          i % 3 ? dress : 'portland:#c5b69f'
        )
      }
    }
  }
  const slope = (l: number, r: number, z: number, y: number, to: number, high: number) => {
    sheet(k, [l, y, z], [r, y, z], [r, high, to], [l, high, to], weathered)
    for (const s of sides) {
      const x = s < 0 ? l : r
      const a: [number, number, number] = [x, y, z],
        b: [number, number, number] = [x, y, to],
        c: [number, number, number] = [x, high, to]
      if (s > 0)
        k.tri(a, b, c, weathered, [
          [0, 0],
          [z - to, 0],
          [z - to, high - y],
        ])
      else
        k.tri(b, a, c, weathered, [
          [0, 0],
          [z - to, 0],
          [0, high - y],
        ])
    }
    k.box((l + r) / 2, y - 0.03, (z + back) / 2 + 0.03, r - l + 0.08, 0.1, z - back + 0.06, dress)
  }
  k.box(w / 2, (base + 0.62) / 2, -0.5, w + 0.14, 0.62 - base, 1.14, dress)
  k.box(w / 2, 0.66, -0.5, w + 0.1, 0.09, 1.1, weathered)
  stage(0.12, w - 0.12, 0, 0.66, 3.15)
  slope(0.08, w - 0.08, 0.05, 3.2, -0.4, 3.75)
  stage(0.2, w - 0.2, -0.38, 3.2, 6.25)
  slope(0.16, w - 0.16, -0.33, 6.3, -0.95, 7.25)
}

// A tabernacle on a brick pedestal at the apex of the west gable.
function niche(k: Kit) {
  const stone = 'portland:#cdbfa6',
    old = 'portland:#aa9b84'
  block(k, -0.64, 0.64, -0.95, 0.12, top - 1, top + 0.5, court)
  for (const s of sides)
    for (const z of [0.02, -0.85])
      for (let i = 0; i < 5; i++)
        k.box(
          s * (0.64 - (i % 2 ? 0.09 : 0.15) + 0.012),
          top - 0.85 + i * 0.3,
          z,
          i % 2 ? 0.2 : 0.32,
          0.28,
          0.24,
          stone
        )
  k.at(0, top, -0.415, 0, () => {
    k.box(0, 0.54, 0, 1.5, 0.1, 1.28, old)
    k.box(0, 0.64, 0, 1.36, 0.12, 1.16, stone)
    // Steep gablets on all four sides carry the change to the upper stage.
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const r = i % 2 ? 0.52 : 0.6,
          z = i % 2 ? 0.6 : 0.5
        k.tri([-r, 0.7, z], [r, 0.7, z], [0, 1.75, z], stone)
        for (const s of sides) {
          k.rod(s * r, 0.72, z + 0.02, 0, 1.8, z + 0.02, 0.055, old, 6)
          const q: [number, number, number][] = [
            [s * r, 0.7, z],
            [s * r, 0.7, 0],
            [0, 1.75, 0],
            [0, 1.75, z],
          ]
          const uv: Vec2[] = [
            [0, 0],
            [z, 0],
            [z, 1.2],
            [0, 1.2],
          ]
          if (s > 0) sheet(k, q[0], q[1], q[2], q[3], old, uv)
          else sheet(k, q[1], q[0], q[3], q[2], old, [uv[1], uv[0], uv[3], uv[2]])
        }
      })
    k.box(0, 1.35, 0, 0.84, 1.3, 0.76, stone)
    k.box(0, 1.98, 0, 0.94, 0.1, 0.86, old)
    // The niche faces the street, with a small figure under the canopy.
    k.box(0, 2.6, -0.06, 0.66, 1.2, 0.46, stone)
    for (const s of sides) k.box(s * 0.28, 2.6, 0.24, 0.1, 1.2, 0.2, stone)
    k.box(0, 2.56, 0.18, 0.46, 0.96, 0.012, '#5c5142')
    k.cyl(0, 2.42, 0.25, 0.07, 0.12, 0.62, old, 8)
    k.ball(0, 2.82, 0.25, 0.075, 0.09, 0.075, old)
    k.box(0, 3.16, 0.04, 0.76, 0.12, 0.68, old)
    for (const s of sides) k.box(s * 0.16, 3.34, 0.04, 0.5, 0.07, 0.62, stone, 0, 0, -s * 0.75)
    k.box(0, 3.45, 0, 0.3, 0.55, 0.3, stone)
    k.ball(0, 3.78, 0, 0.13, 0.13, 0.13, old)
  })
}

const model: BuildingDetail = {
  id: 'w137975137',
  name: 'Magdalene College Chapel',
  partOf: 'w137975134',
  // From the Master's Garden, clear of the wall that closes Second Court.
  view: [-79, -749, -85.6, -734.9, 5],
  eaves,
  mass(k, site) {
    const p = site.points
    edge(k, site, p[2], p[3], (w, base) => side(k, w, base, [2.7, 7.5, 13.2], [10.4], 1.15))
    edge(k, site, p[6], p[7], (w, base) => side(k, w, base, [4.2, 10.5, 15.2], [7.4, 18.4], 0))
    // The outer face and north return of the buttress, then its west side
    // where it stands clear of the Old Library.
    edge(k, site, p[0], p[1], (w, base) => buttress(k, w, base))

    // Both gables are as wide as the body of the building. The south slope
    // runs on behind the Hall gable and meets the Hall roof in a valley.
    const unit = (a: Vec2, b: Vec2): Vec2 => {
      const w = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
    }
    const e = unit(p[5], p[6]),
      back = 1.22
    const south: Vec2 = [p[5][0] - e[0] * back, p[5][1] - e[1] * back]
    edge(k, site, south, p[6], (w, base) => {
      const line: Vec2[] = [
        [0, eaves],
        [w / 2, top + 0.14],
        [w, eaves],
      ]
      windowWall(k, w, base, line, dark, [
        {
          ...window(back + 3.45, 3.1, 5),
          sill: 2.6,
          h: 5.1,
          arch: { rise: 1.55, crown: 0.42 },
          jamb: 0.34,
          hood: 'arch',
        },
      ])
      coping(k, line)
      gableBack(k, line, eaves, dark)
      course(k, w, 0.62, 0.09, 0.085, dress)
      k.box(w + 0.02, eaves - 0.1, -0.06, 0.5, 0.36, 0.42, dress)
      // A stone cross on the apex, seen over the corner from Second Court.
      const y = top + 0.2
      k.box(w / 2, y + 0.12, -0.14, 0.36, 0.3, 0.36, dress)
      k.box(w / 2, y + 0.72, -0.14, 0.11, 0.95, 0.11, weathered)
      k.box(w / 2, y + 0.86, -0.14, 0.58, 0.11, 0.1, weathered)
      k.cyl(w / 2, y + 0.86, -0.14, 0.2, 0.2, 0.06, weathered, 12, Math.PI / 2)
    })

    const body = 8.5
    const f = unit(p[7], p[0])
    const corner: Vec2 = [p[7][0] + f[0] * body, p[7][1] + f[1] * body]
    edge(k, site, p[7], p[0], (w, base) => {
      const line: Vec2[] = [
        [0, eaves + 0.3],
        [body / 2, top + 0.42],
        [body, eaves + 0.3],
      ]
      // Only a strip of this gable shows above the Old Library roof.
      for (const z of [0.02, -0.36]) {
        const q = z > 0 ? line : line.map(([x, y]): Vec2 => [body - x, y])
        const paint = () => {
          for (let i = 1; i < 3; i++)
            sheet(
              k,
              [q[i - 1][0], q[i - 1][1] - 1.1, 0],
              [q[i][0], q[i][1] - 1.1, 0],
              [...q[i], 0],
              [...q[i - 1], 0],
              court
            )
        }
        if (z > 0) k.at(0, 0, z, 0, paint)
        else k.at(body, 0, z, Math.PI, paint)
      }
      k.at(0, 0, 0.05, 0, () => coping(k, line, honey, 0.56))
      k.box(body + 0.05, eaves + 0.14, -0.16, 0.62, 0.42, 0.56, honey)
      k.at(body / 2, 0, 0, 0, () => niche(k))
      if (w > body)
        sheet(k, [body, base, -0.02], [w - 0.1, base, -0.02], [w - 0.1, 3.1, -0.02], [body, 3.1, -0.02], court)
    })
    k.at(0, lower(site), 0, 0, () => {
      const s = along(p[5], p[6], (Math.hypot(p[6][0] - p[5][0], p[6][1] - p[5][1]) - back) / 2)
      const west: Vec2 = [p[7][0] + (f[0] * body) / 2, p[7][1] + (f[1] * body) / 2]
      pitch(k, [up(corner, eaves), up(south, eaves), up(s, top), up(west, top)], oldTile)
      pitch(k, [up(p[6], eaves), up(p[7], eaves), up(west, top), up(s, top)], oldTile)
      ridge(k, up(west, top), up(s, top), '#7d5a48')
    })
    return true
  },
}
export default model
