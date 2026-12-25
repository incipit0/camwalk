import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { foliage, leafCard } from '../plants'
import {
  brick,
  column,
  concrete,
  edge,
  loggia,
  recess,
  roof,
  seams,
  slit,
  wall,
  type Part,
} from '../regional/newHallRanges'
import { sheet, type P3 } from '../regional/placeParts'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Orchard Court, New Hall, now Murray Edwards College, by Chamberlin, Powell and
// Bon, 1962 to 1966. Plan from OpenStreetMap. Wall tops, roofs, the seven roof
// terraces on the road and the two fire stairs: Environment Agency 1 m lidar.
// Court front: photograph of 2024 on the page of Walters and Cohen Architects,
//   https://www.waltersandcohen.com/projects/murray-edwards-college-cambridge
// Road front and stairs: N Chadwick, 24 September 2019,
//   https://www.geograph.org.uk/photo/6674888
// and 5 October 2020, https://www.geograph.org.uk/photo/6958070
// South-east leg: city council suburbs study, March 2009. The windows of the road
// front and of the west leg are spaced by eye. The sunken lights in the roofs of the
// two legs are left out, because no walker can see them.
type Rows = Vec2[]
// Heights are above the median corner, 14.84 m over the Cam.
const eaves = 10.86,
  high = 11.96, // road wall between the terraces
  low = 8.56, // road wall at a terrace
  band = 10.3 // foot of the concrete along the top
const court: Rows = [
    [1.86, 3.36],
    [3.76, 4.46],
    [4.76, 6.06],
    [6.46, 7.16],
    [7.46, 10.16],
  ],
  road: Rows = [
    [1.36, 3.16],
    [3.46, 4.26],
    [4.46, 5.86],
    [6.06, 6.76],
    [7.16, 8.16],
  ]
const module = 14.3

/** One front of the court system. `kinds` gives the middle of each bay in turn. */
function courtParts(w: number, start: number, kinds: string, foot: number, from = 0): Part[] {
  const parts: Part[] = []
  const rows = (top = 9) => court.filter(([y], i) => y >= from && i <= top)
  const add = (u: number, size: number, make: () => Part) => {
    if (u - size / 2 > 0.35 && u + size / 2 < w - 0.35) parts.push(make())
  }
  for (let i = -1, x = start - module; x < w; i++, x += module) {
    const at = (u: number) => x + u
    add(at(0.7), 1.4, () =>
      recess(at(0.7), 1.4, from || foot, 9.7, Math.max(3.4, from), [
        [4.76, 6.06],
        [6.46, 7.16],
        [7.46, 9.1],
      ])
    )
    for (const u of [3.95, 12.05]) add(at(u), 1.3, () => column(at(u), 1.3, rows()))
    for (const u of [5.38, 10.62]) add(at(u), 0.75, () => column(at(u), 0.75, [court[4]]))
    const kind = kinds[i + 1]
    add(at(8), 3.7, () =>
      kind === 'C' ? loggia(at(8), 3.7, 8.1, 10.16) : column(at(8), 3.7, [[9.26, 10.16]], { lights: 2 })
    )
    const windows = kind === 'B' ? rows(3) : rows(0)
    if (windows.length)
      for (const u of [7.05, 8.95]) add(at(u), 1.6, () => column(at(u), 1.6, windows, { lights: 2 }))
    if (kind !== 'B') add(at(8), 3.7, () => loggia(at(8), 3.7, 3.76, 6.75))
  }
  return parts
}

/** Wall with its concrete top. */
function face(k: Kit, l: number, r: number, foot: number, parts: Part[]) {
  wall(k, [l, r], [foot, band], parts)
  quad(k, l, r, band, eaves, 0, concrete)
}

// Metres from the south-east corner of the road front. High blocks alternate with terraces.
const steps = [0, 5.8, 15.8, 24.8, 29.8, 36.8, 42.8, 50.8, 56.8, 63.8, 70.8, 78.8, 83.8, 91.8, 101.8, 106.83]
const deep = 2

function roadBlock(k: Kit, l: number, r: number, foot: number) {
  const end = r - l < 6,
    parts: Part[] = []
  const slits = end ? [l ? l + 1.5 : 1.6] : [l + 1.75, l + 4.1]
  for (const x of slits) {
    if (!end) parts.push(slit(x, 1.6, 1.7, 1.1))
    parts.push(slit(x, 1.6, 5.08, 0.46), slit(x, 1.6, 7.3, 0.46))
  }
  if (!end) parts.push(column(r - 0.95, 1.3, road))
  wall(k, [l, r], [foot, high], parts)
  k.box((l + r) / 2, high + 0.05, -0.15, r - l + 0.04, 0.1, 0.36, concrete)
  quad(k, l, r, 3.22, 3.4, 0.03, concrete)
  if (!end) return
  // Fire door beside each stair
  const x = l ? 104.5 : 3.6,
    y = l ? 0.24 : 0.93
  k.box(x, y + 1.05, 0.03, 1.06, 2.14, 0.08, 'metal:#6f7678')
  k.box(x, y + 1.02, 0.08, 0.9, 2.04, 0.05, 'metal:#83898a')
  k.box(x, y + 2.3, 0.35, 1.5, 0.1, 0.8, concrete)
}

function terrace(k: Kit, l: number, r: number, foot: number) {
  const parts = [
    column(l + 0.9, 0.75, road),
    column(r - 0.8, 1, road),
    recess(l + (r - l > 9 ? 6.2 : 2.5), 1.4, foot, low - 0.4, 3.2, road.slice(2, 4), 0.9),
  ]
  if (r - l > 9) parts.push(column(l + 3.4, 1.3, road))
  wall(k, [l, r], [foot, low], parts)
  k.box((l + r) / 2, low + 0.05, -0.15, r - l, 0.1, 0.36, concrete)
  quad(k, l, r, 3.22, 3.4, 0.03, concrete)
  // Rooms open onto the terrace through a white glazed front.
  sheet(
    k,
    [
      [l, 8.2, -0.3],
      [r, 8.2, -0.3],
      [r, 8.2, -deep],
      [l, 8.2, -deep],
    ],
    'flags:#c4beb2'
  )
  quad(k, l, r, 8.2, 11.1, -deep, 'glass:#5b6c72')
  const n = Math.round((r - l) / 1.15)
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, 9.65, 0.04 - deep, 0.09, 2.9, 0.09, '#eceae4')
  for (const y of [9.1, 11.04]) k.box((l + r) / 2, y, 0.05 - deep, r - l, 0.12, 0.1, '#eceae4')
  k.box((l + r) / 2, 11.42, 0.1 - deep, r - l, 0.56, 0.3, '#e4e2da')
  // Side walls of the higher blocks
  for (const [x, s] of [
    [l, 1],
    [r, -1],
  ])
    k.at(x, 0, -deep / 2, (s * Math.PI) / 2, () => quad(k, -deep / 2, deep / 2, 8.2, high, 0, brick))
}

/** Steel drum with bars in place of its mesh, round a spiral of open treads. */
function fireStair(k: Kit, x: number, z: number, ground: number, creeper: boolean) {
  const r = 1.55,
    top = 11.06,
    steel = 'metal:#7f8688',
    sides = 20
  k.at(x, 0, z, 0, () => {
    const on = (turn: number, y: number, out = r): P3 => [out * Math.cos(turn), y, out * Math.sin(turn)]
    const hoop = (y: number, h: number, out = r) => {
      for (let i = 0; i < sides; i++) {
        const [a, b] = [i, i + 1].map((j) => (j * 2 * Math.PI) / sides)
        k.tri(on(b, y, out), on(a, y, out), on(a, y + h, out), steel)
        k.tri(on(b, y, out), on(a, y + h, out), on(b, y + h, out), steel)
      }
    }
    k.cyl(0, (top + ground) / 2, 0, 0.09, 0.09, top - ground, steel, 8)
    for (let i = 0; i < 2 * sides; i++) {
      // The bridge and the foot of the stair need a way in.
      const turn = ((i + 0.5) * Math.PI) / sides,
        open = Math.abs(turn - 1.5 * Math.PI) < 0.5
      for (const [a, b] of open
        ? [
            [ground + 2.2, 8.56],
            [10.6, top],
          ]
        : [[ground, top]])
        k.rod(...on(turn, a), ...on(turn, b), i % 5 ? 0.013 : 0.035, steel, 3)
    }
    for (const y of [ground + 0.05, 3.4, 5.9, 8.4]) hoop(y, 0.12)
    hoop(top - 0.3, 0.42, r + 0.06)
    k.cyl(0, top + 0.12, 0, r + 0.08, r + 0.08, 0.06, 'metal:#6d7376', sides)
    const n = Math.round((8.4 - ground) / 0.2)
    for (let i = 0; i < n; i++) {
      const y = ground + ((i + 1) * (8.4 - ground)) / n,
        a = -Math.PI / 2 + ((n - i) * Math.PI) / 8,
        b = a - Math.PI / 7
      k.tri(on(b, y, 0.08), on(a, y, 1.48), on(b, y, 1.48), 'metal:#565c5e')
      if (i % 2) k.tri(on(a, y - 0.2, 1.48), on(a, y, 1.48), on(b, y, 1.48), 'metal:#4d5254')
    }
    // Bridge to the terrace
    const reach = z - 1.4
    k.box(0, 8.5, -1.5 - reach / 2, 1.5, 0.1, reach, 'metal:#61676a')
    for (const s of [-1, 1]) {
      for (const y of [8.9, 9.6]) k.rod(s * 0.75, y, -1.4, s * 0.75, y, -1.5 - reach, 0.022, steel, 4)
      for (const t of [0.1, 0.5, 0.95])
        k.rod(s * 0.75, 8.5, -1.5 - reach * t, s * 0.75, 9.6, -1.5 - reach * t, 0.02, steel, 4)
    }
    if (!creeper) return
    // Virginia creeper hides most of this one, with the oldest leaves already red.
    const looks = ['#8f4a3a', '#6f8348', '#a5563f', '#5f7a44', '#8a6b40'].map(foliage),
      gap = (turn: number) => Math.abs(((turn + 20 * Math.PI) % (2 * Math.PI)) - 1.5 * Math.PI) < 0.5
    const panels = 24,
      crest = (i: number) => top - 0.25 - ((i * 7) % 5) * 0.16
    for (let i = 0; i < panels; i++) {
      const [a, b] = [i, i + 1].map((j) => (j * 2 * Math.PI) / panels)
      if (gap((a + b) / 2)) continue
      const { core } = looks[(i * 3) % 5],
        [p, q, t, u] = [
          on(b, ground, r + 0.03),
          on(a, ground, r + 0.03),
          on(a, crest(i), r + 0.03),
          on(b, crest((i + 1) % panels), r + 0.03),
        ]
      k.tri(
        p,
        q,
        t,
        core,
        [
          [0, 0],
          [0.42, 0],
          [0.42, crest(i) - ground],
        ],
        [0.55, 0.55, 0.9]
      )
      k.tri(
        p,
        t,
        u,
        core,
        [
          [0, 0],
          [0.42, crest(i) - ground],
          [0, crest(i) - ground],
        ],
        [0.55, 0.9, 0.9]
      )
    }
    for (let i = 0; i < 420; i++) {
      const v = (i + 0.5) / 420,
        turn = i * 2.39996,
        size = 0.6 + ((i * 0.618) % 1) * 0.4,
        y = ground + v * (top - ground - 0.4)
      if (gap(turn)) continue
      const [c, s] = [Math.cos(turn), Math.sin(turn)],
        lean = ((i * 0.7549) % 1) - 0.5,
        // Colours change in patches up and round the drum.
        patch = Math.floor(2.5 + 1.6 * Math.sin(turn + y * 0.9) + 0.9 * Math.sin(3 * turn - y * 0.5)),
        { tints, light = 1 } = looks[Math.max(0, Math.min(4, patch))]
      leafCard(
        k,
        (u, t) => [
          c * (r + 0.05 + 0.26 * t) - s * size * (u * 0.34 + lean * t),
          y + size * (0.75 * t - 0.25 - 0.1 * u * lean),
          s * (r + 0.05 + 0.26 * t) + c * size * (u * 0.34 + lean * t),
        ],
        tints[i % tints.length],
        [0.6 * light, 1.05 * light]
      )
    }
  })
}

const model: BuildingDetail = {
  id: 'w155165976',
  name: 'Orchard Court, Murray Edwards College',
  view: [-627.5, -1177.5, -634, -1203.6, 5],
  wall: brick,
  eaves,
  roofRise: 0,
  mass(k, { points: p }) {
    if (p.length !== 8) return false
    const foot = (y: number) => (k.scope === 'building' ? -0.12 : y)

    // Court fronts. The covered walkway meets the west leg at its south end.
    edge(k, p[0], p[1], (w) => {
      const from = 6.45
      const parts = courtParts(w, 7.4, 'BAC', foot(-0.38))
      face(
        k,
        from,
        w,
        foot(-0.38),
        parts.filter((q) => q.hole.l > from)
      )
      wall(
        k,
        [0, from],
        [foot(-0.38), band],
        [
          { ...column(2.6, 2.2, [[0.1, 2.9]], { lights: 2, sill: false, tint: '#4a4a46' }) },
          column(3.63, 0.75, [court[4]]),
          column(5.05, 1.3, court.slice(2)),
        ]
      )
      quad(k, 0, from, band, eaves, 0, concrete)
    })
    edge(k, p[1], p[2], (w) => face(k, 0, w, foot(-0.16), courtParts(w, 5.5, 'BABAAB', foot(-0.16))))
    edge(k, p[2], p[3], (w) => face(k, 0, w, foot(-0.53), courtParts(w, 8.7, 'ABA', foot(-0.53))))
    // Outer side and end of the south-east leg. The end stands on the north range.
    edge(k, p[4], p[5], (w) => {
      face(k, 0, w, foot(-0.43), courtParts(w, 4.2, 'CCCC', foot(-0.43)))
    })
    edge(k, p[3], p[4], (w) => face(k, 0, w, 3.66, courtParts(w, -2.1, 'BCB', 3.66, 3.7)))

    // Road front, then the west leg above the service yards
    edge(k, p[5], p[6], (w) => {
      steps.slice(1).forEach((r, i) => {
        const l = steps[i],
          b = foot(-0.16)
        if (i % 2) terrace(k, l, Math.min(r, w), b)
        else roadBlock(k, l, Math.min(r, w), b)
      })
    })
    edge(k, p[6], p[7], (w) => {
      const lower: Vec2 = [-0.05, 0.95],
        parts: Part[] = []
      for (const [i, x] of [4, 17.2, 30.4].entries()) {
        parts.push(
          column(x, 1.3, i ? [lower, ...road.slice(0, 4), [7.16, 9.4]] : [...road.slice(0, 4), [7.16, 9.4]])
        )
        for (const u of [x + 3.1, x + 5.6]) {
          if (u > 10) parts.push(slit(u, 1.6, -0.05, 0.9))
          parts.push(slit(u, 1.6, 2.3, 0.46), slit(u, 1.6, 5.08, 0.46), slit(u, 1.6, 7.9, 0.46))
        }
        if (i < 2) parts.push(recess(x + 9.4, 1.4, foot(-1.16), 9.7, 1.6, [[2, 3.6], ...road.slice(2, 4)], 0.9))
      }
      face(k, 0, w, foot(-1.16), parts)
    })
    edge(k, p[7], p[0], (w) => {
      // Pearl House hides the rest of this end below its own roof.
      quad(k, 0, 4.3, foot(-0.86), band, 0, brick)
      quad(k, 4.3, w, 9.7, band, 0, brick)
      quad(k, 0, w, band, eaves, 0, concrete)
    })

    // Roofs. The long slope rises from the court to the road, and the ridge of
    // each leg runs into it.
    const ridge = 12.06,
      [near, front] = [11.68, 11.85]
    edge(k, p[5], p[6], (w) => {
      // The range is a little deeper at its west end.
      const back = -7.68,
        far = -8.03
      sheet(
        k,
        [
          [-0.1, near, -deep],
          [w + 0.1, near, -deep],
          [w + 0.1, eaves, far],
          [-0.1, eaves, back],
        ],
        roof
      )
      seams(k, [[0.3, back], eaves], [[w - 0.3, far], eaves], [[0.3, -deep], near], 48, 'metal:#7d8386')
      k.box(w / 2, eaves - 0.03, (back + far) / 2, w, 0.1, 0.05, 'metal:#565b5d', 0, 0.0033)
      steps.slice(1).forEach((r, i) => {
        if (i % 2) return
        const l = steps[i]
        sheet(
          k,
          [
            [l, front, -0.3],
            [r, front, -0.3],
            [r, near, -deep],
            [l, near, -deep],
          ],
          roof
        )
        k.at(0, 0, -0.33, Math.PI, () => quad(k, -r, -l, front - 0.05, high, 0, brick))
      })
      // The ends of the long slope rise above the walls of the legs.
      for (const [x, s] of [
        [0, -1],
        [w, 1],
      ])
        k.at(x, 0, 0, (s * Math.PI) / 2, () => {
          const [a, b] = [s * 0, s * -back]
          const ring: P3[] = [
            [a, eaves, 0],
            [b, eaves, 0],
            [s * deep, near, 0],
            [s * deep, high, 0],
            [a, high, 0],
          ]
          sheet(k, s > 0 ? ring : ring.reverse(), brick)
        })
      for (const [x, z, ground, leafy] of [
        [6.43, 4.6, 0.93, false],
        [100.77, 4.6, 0.18, true],
      ] as const)
        fireStair(k, x, z, k.scope === 'building' ? 0 : ground, leafy)
    })
    for (const [a, b, wide, from, to] of [
      [p[4], p[5], 11.8, -0.12, 37.01],
      [p[6], p[7], 12.6, 2, 44.96],
    ] as const)
      edge(k, a, b, () => {
        const mid = -wide / 2
        for (const s of [1, -1]) {
          const out = mid + s * (wide / 2 + 0.12)
          const ring: P3[] = [
            [from, eaves, out],
            [to, eaves, out],
            [to, ridge, mid],
            [from, ridge, mid],
          ]
          sheet(k, s > 0 ? ring : ring.reverse(), roof)
          k.box((from + to) / 2, eaves - 0.02, out, to - from, 0.12, 0.06, 'metal:#565b5d')
          seams(
            k,
            [[from + 0.1, out], eaves],
            [[to - 0.1, out], eaves],
            [[from + 0.1, mid], ridge],
            14,
            'metal:#7d8386'
          )
        }
        // Gables at the free end and above the roof terrace
        for (const [x, s, finish] of [
          [from, -1, from < 0 ? concrete : '#e4e2da'],
          [to, 1, from < 0 ? '#e4e2da' : concrete],
        ] as const)
          k.at(x - s * 0.1, 0, mid, (s * Math.PI) / 2, () =>
            k.tri([-wide / 2, eaves - 0.01, 0], [wide / 2, eaves - 0.01, 0], [0, ridge - 0.01, 0], finish)
          )
      })
    return true
  },
}
export default model
