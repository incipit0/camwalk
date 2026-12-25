import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { absolute, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { terrainHeight } from '@camwalk/shared'
import { face as upward } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import { crossing, kerb, kerbside, mown, road, walk, type Kerbside } from '../kerbside'
import { bushes } from '../margaretPlants'
import type { Place } from '../placePainters'
import { along, lampColumn, pave } from '../placeParts'
import { beside, strip, thicket, tuft } from '../ruralParts'
import plan, { poles, street } from './plans/margaretRoad'

// St Margaret's Road and Bandon Road, Girton, with the turning head, the drive
// to Nos 36 to 38 and Girton Footpath 12.
// Verge between kerb and footway, crossovers, columns, poles and small trees:
// Keith Edkins, 24 January 2008, https://www.geograph.org.uk/photo/667065
// Name plate at Girton Road: 9 May 2010, https://www.geograph.org.uk/photo/1849506
// Footpath, kerb, bed and barriers: CycleStreets, 5 July 2020,
//   https://www.cyclestreets.net/location/142123/ and /142124/
// Footpath width: Definitive Statement, Girton, Cambridgeshire County Council.
// Garden lines: OpenStreetMap, 25 December 2026. Trees: Environment Agency lidar.
// Kerbs, verges and footways of St Margaret's Road: intensity of the same lidar,
// December 2019 and February 2023. The carriageway is 5.4 m wide. Its middle lies
// 0.8 m north-east of the mapped line, and so do the surveyed roofs from their
// mapped outlines. The line is therefore true to the homes and stays. The mapped
// garden fences stand about 1.3 m further south-west, so the front gardens move.
// Estimated: lamp and pole positions, crossovers away from the surveyed gaps,
// all of Bandon Road, and the finish of the footways in Wilderspin Close.
// There is no photograph of either street.
const last = 154.1 // Distance to the straight that the plan measures along
const on = (...pairs: number[]) =>
  Array.from({ length: pairs.length / 2 }, (_, i): Vec2 => [last + pairs[2 * i], last + pairs[2 * i + 1]])
// Both sides of St Margaret's Road alike, about the mapped line
const measured: Kerbside['line'] = [
  [0, 2.7, 4.5, 6.2],
  [400, 2.7, 4.5, 6.2],
]
const sides: Record<string, { left?: Kerbside; right?: Kerbside } | undefined> = {
  w4076061: {
    left: {
      line: measured,
      drives: [
        [26, 29],
        [55.5, 58.5],
        [83, 86],
        [99, 102],
        [108, 111],
        [118, 121],
        [131, 134],
        ...on(-17.6, -14.6, -1.4, 1.6, 5, 8, 21.4, 24.2),
        ...on(26.9, 30.3, 42.7, 46.9, 52.1, 55.9, 59.4, 62.4, 70.6, 74.3, 85.4, 90.4, 94.4, 102.4),
      ],
      open: [
        [0, 4.4],
        [70, 79.1],
      ],
    },
    right: {
      // Narrower before a building near Girton Road, mapped 5.8 m from the line
      line: [
        [0, 2.7, 4.3, 5.7],
        [36, 2.7, 4.3, 5.7],
        [46, 2.7, 4.5, 6.2],
        [400, 2.7, 4.5, 6.2],
      ],
      drives: [
        [15.5, 18.5],
        [46.7, 49.7],
        [92, 95],
        [103.4, 106.4],
        [116, 119],
        [127.5, 130.5],
        [145.4, 148.4],
        ...on(8.4, 11.6, 13.3, 15.8, 47.7, 51.3, 66.4, 69.5, 77.6, 82.2, 90.5, 94.7),
      ],
      open: [[0, 4.4], on(29, 43)[0]],
    },
  },
  w4076063: {
    left: {
      line: [
        [0, 2.6, 3.7, 5.2],
        [205, 2.6, 3.7, 5.2],
      ],
      drives: [
        [45.2, 49],
        [60.4, 63.6],
        [76.8, 80.6],
        [82.2, 85.8],
        [98.6, 102.4],
        [103.5, 106.8],
        [117, 120],
        [136.5, 139.5],
        [150, 153],
        [165, 168],
        [186.6, 189.6],
      ],
      open: [[0, 7.3]],
    },
    right: {
      line: [
        [0, 2.95, 4.8, 6.4],
        [126, 2.95, 4.8, 6.4],
        [142, 2.8, 3, 4.45],
        [186, 2.8, 3, 4.45],
        [205, 2.8, 3.9, 5.4],
      ],
      drives: [
        [40.4, 43.4],
        [53.8, 56.8],
        [72.6, 78],
        [94.6, 99.4],
        [116.4, 119.4],
        [142.8, 145.8],
        [160.4, 163.4],
        [174.6, 177.4],
      ],
      open: [[0, 7.3]],
    },
  },
  // The far side of the turning head. Its drives lead to Nos 42 to 46.
  w122941334: {
    right: {
      line: [
        [0, 2.95, 2.95, 4.43],
        [40, 2.95, 2.95, 4.43],
      ],
      drives: [
        [0, 3.4],
        [14.1, 19.1],
      ],
    },
  },
}

type Ribbon = NonNullable<Place['ribbon']>
const path: Ribbon = (k, _f, i, s) => {
  // About 2.3 m of tarmac survives between the overgrown edges.
  strip(k, s, -0.72, 1.6, 'asphalt:#a5a199', -0.016)
  // The bare margins begin with the fences.
  const start = i ? 0 : 0.246
  strip(k, s, -1.05, -0.7, 'aggregate:#7f7a5c', -0.026, start)
  strip(k, s, 1.58, 2.2, 'aggregate:#7f7a5c', -0.026, start)
  for (let t = 5 + i * 3; t < s.d - 3; t += 11.5) {
    const l = -0.5 + ((t * 7) % 4) * 0.2
    strip(k, s, l, l + 0.9, i % 2 ? 'asphalt:#8f8c86' : 'asphalt:#bdb9b0', -0.0105, t / s.d, (t + 1.9) / s.d)
  }
}
/** Wilderspin Close: a plain street with the usual kerbs and tarmac footways. */
const close: Ribbon = (k, f, i, s) => {
  strip(k, s, -s.half, s.half, road, -0.009)
  for (const side of [-1, 1])
    raisedFootway(f, i, side, s, {
      tri: (...[a, b, c, tint, uv]: Parameters<Kit['tri']>) =>
        upward(k, a, b, c, tint.startsWith('pavement') ? walk : tint, uv),
      groundWall: (...wall: Parameters<Kit['groundWall']>) => k.groundWall(...wall),
    })
}
const ribbon: Ribbon = (k, f, i, s) => {
  if (f.id === 'w4076062') return path(k, f, i, s)
  if (f.id === 'w4076065') return close(k, f, i, s)
  const plan = sides[f.id]
  if (!plan) return
  for (const side of [-1, 1] as const) {
    const own = side < 0 ? plan.left : plan.right
    if (own) kerbside(k, f, i, s, side, own)
  }
}

const arc = (s: number, r: number, size: number, from: number, to: number, n = 6): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [s + size * Math.cos(a), r + size * Math.sin(a)]
  })
const place = (ring: Vec2[]) => ring.map(([s, r]) => street(s, r))
/** Kerb stones along a line. Their road side is to the right. */
function stones(k: Kit, ring: Vec2[], up = 0.026) {
  const line = place(ring)
  terrain(k, () =>
    line.slice(1).forEach((b, i) => {
      const a = line[i]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        k.box(0, up - 0.06, -0.065, length(a, b) + 0.03, 0.12, 0.13, kerb)
      )
    })
  )
}

// Kerb returns, in metres along and across St Margaret's Road
const north = arc(106.5, -7.9, 5.2, 90, 0),
  south = arc(109.6, 6.3, 3.6, -90, 0)
const west = arc(29, 6.7, 4, -90, 0),
  east = arc(42.5, 6.7, 4, 180, 270)

/** Street name on two short posts, facing local +Z. */
function plate(k: Kit, [x, z]: Vec2, yaw: number, text: string, w: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.16), 0.36, -0.04, 0.07, 0.9, 0.06, 'metal:#2f3231')
      k.box(0, 0.66, 0, w, 0.24, 0.025, 'enamel:#eeece4')
      k.sign(0, 0.66, 0.015, w - 0.04, 0.2, text, '#f0eee6', '#22231f', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.56,
      })
    })
  )
}

/** Weathered upright boards, which pass within reach on the footpath. Rails stand on the left of the line. */
function boards(k: Kit, line: Vec2[], height: number, tint: string) {
  const wood = 'matte:' + tint
  along(k, line, 1.83, (w, i, last) => {
    k.box(0, height / 2 + 0.06, 0, w, height - 0.12, 0.024, wood)
    // Every other board laps its neighbours. The tops are uneven.
    for (let j = 0; j < 6; j++) {
      const lift = (((i * 5 + j * 3) % 7) - 3) * 0.009
      k.box(((j + 0.5) / 6 - 0.5) * w, height / 2 + 0.06 + lift, 0, w / 11, height - 0.1, 0.056, wood)
    }
    for (const y of [0.4, height - 0.35]) k.box(0, y, -0.05, w, 0.08, 0.05, wood)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, height / 2, -0.06, 0.1, height, 0.1, wood)
  })
}

/** Two-rail tubular barrier with traces of yellow paint. */
function barrier(k: Kit, [a, b]: Vec2[]) {
  const w = length(a, b),
    steel = 'metal:#7f8688'
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (const s of [-1, 1]) k.rod((s * w) / 2, -0.1, 0, (s * w) / 2, 1, 0, 0.03, steel)
      for (const y of [0.42, 1]) {
        k.rod(-w / 2 - 0.02, y, 0, w / 2 + 0.02, y, 0, 0.03, steel)
        k.rod(-w * 0.42, y, 0, w * (y > 0.5 ? 0.36 : 0.2), y, 0, 0.0315, 'metal:#c2a243')
      }
    })
  )
}

const bare: Place = {
  ribbon,
  *paint(k) {
    // Turning head, one sheet with the end of the road
    pave(
      k,
      place([
        [98, -2.7],
        ...north,
        [111.35, -12.4],
        [117.1, -12.4],
        [119.1, 7.8],
        [113.2, 7.8],
        ...[...south].reverse(),
        [98, 2.7],
      ]),
      -0.009,
      road
    )
    stones(k, [[104.4, -2.7], ...north], 0.018)
    stones(k, [[118.9, 7.8], [113.2, 7.8], ...[...south].reverse(), [107.6, 2.7]])
    // Tarmac apron at the mouth of the footpath, and lawn beside it
    const lawn = north.slice(3)
    pave(
      k,
      place([
        [104.3, -2.7],
        ...north.slice(0, 4),
        [109.4, -5.5],
        [108.9, -9],
        [107.4, -15],
        [106.6, -15],
        [105.8, -12.4],
        [106, -6.2],
        [104.3, -6.2],
      ]),
      -0.013,
      walk
    )
    pave(
      k,
      place([...lawn, [111.55, -9], [109.7, -11.2], [108.95, -12.3], [108.9, -9], [109.4, -5.5]]),
      -0.02,
      mown
    )
    pave(
      k,
      place([
        [111.55, -9],
        [109.7, -11.2],
        [109.2, -14],
        [108.7, -21],
        [107.75, -41.8],
        [111, -41.8],
        [112.1, -21],
        [112.9, -12.2],
      ]),
      -0.013,
      crossing
    )
    // Soil below the bed by the footpath
    pave(
      k,
      place([
        [107.2, -30.4],
        [107.7, -12.3],
        [108.9, -12.3],
        [108.35, -30.4],
      ]),
      -0.008,
      'aggregate:#6f5a47'
    )
    // Corner by Pilgrim's Way
    pave(k, place([[107.4, 2.7], ...south, [113.2, 7.8], [109.4, 7.9], [107.6, 6]]), -0.02, mown)
    yield
    // Wide mouth of Bandon Road, with grass between its kerbs and the footways
    pave(k, place([[29, 2.7], ...west, [32.8, 6.7], [31.4, 4.6], [29, 4.5]]), -0.033, mown)
    pave(k, place([...east, [43, 2.7], [43, 4.5], [40, 4.6], [38.7, 6.7]]), -0.033, mown)
    pave(k, place([[29, 2.6], ...west, [33.1, 9.2], [38.4, 9.2], ...east, [42.5, 2.6]]), -0.009, road)
    for (const corner of [west, east]) stones(k, [...corner].reverse(), 0.02)
    // Both footways of Bandon Road lead to the shared path at its end.
    pave(
      k,
      [
        [-1954.1, -2372.1],
        [-1944.5, -2366.9],
        [-1945.4, -2365.2],
        [-1955, -2370.4],
      ],
      -0.024,
      walk
    )
    yield
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'rail') barrier(k, line)
      else if (kind === 'ivy')
        thicket(k, line, depth, height, {
          rough: 0.12,
          core: ['#6a8a4a', '#729250'],
          tints: ['#b0cb94', '#9fbd85'],
          sprays: 17,
          size: 0.4,
        })
      else if (kind === 'bed')
        bushes(k, line, depth, height, {
          core: ['#6f8f46', '#7b9348'],
          tints: ['#b9cc84', '#d3cf6c', '#9ab77b'],
        })
      else if (kind === 'laurel')
        thicket(k, line, depth, height, {
          rough: 0.08,
          core: ['#6a8c54', '#62834d'],
          tints: ['#b5cfa2', '#a3c092'],
          sprays: 17,
          size: 0.44,
        })
      else boards(k, line, height, { brown: '#7a5c48', grey: '#8f887c', dark: '#66543f' }[kind]!)
      yield
    }
    // Weeds at the foot of the fences
    for (let i = 0; i < 46; i++) {
      const r = -14 - i * 2,
        s = i % 3 ? 104.75 + (i % 2) * 0.08 : 107.25
      tuft(
        k,
        ...street(s + (r > -30 ? 0.7 : r > -50 ? 0.25 : 0), r),
        0.28 + (i % 4) * 0.07,
        i % 5 ? 'matte:#6f8246' : 'matte:#8a8a50'
      )
    }
    yield
    const main = region.roads.find((f) => f.id === 'w4076061')!.points,
      side = region.roads.find((f) => f.id === 'w4076063')!.points
    for (const s of [22, 64, 105, 140, 178.5, 203.8, 237.2]) {
      const { x, z, yaw } = beside(main, s, -3.6)
      lampColumn(k, x, z, yaw, 6)
    }
    for (const s of [22, 66.8, 109.5, 157, 192]) {
      const { x, z, yaw } = beside(side, s, -3.45)
      lampColumn(k, x, z, yaw, 6)
    }
    for (const [s, r] of [
      [107.3, -43],
      [107.3, -76.5],
    ])
      lampColumn(k, ...street(s, r), -Math.PI / 2 - 0.616, 5)
    yield
    const tops = poles.map(([x, z]) => [x, terrainHeight(x, z), z])
    absolute(k, () => {
      tops.forEach(([x, y, z], i) => {
        k.cyl(x, y + 3.9, z, 0.09, 0.13, 8, 'matte:#6f5d4a', 8)
        k.box(x, y + 7.5, z, 0.9, 0.08, 0.08, 'matte:#6f5d4a', 0, 0.95)
        const next = tops[i + 1]
        if (!next) return
        // Each span sags a little in the middle.
        const sag = [(x + next[0]) / 2, (y + next[1]) / 2 + 7.1, (z + next[2]) / 2]
        k.rod(x, y + 7.62, z, sag[0], sag[1], sag[2], 0.011, 'matte:#2d2d2b', 4)
        k.rod(sag[0], sag[1], sag[2], next[0], next[1] + 7.62, next[2], 0.011, 'matte:#2d2d2b', 4)
      })
    })
    const entry = beside(main, 9.5, -3.9)
    plate(k, [entry.x, entry.z], entry.yaw - Math.PI / 2, "ST MARGARET'S ROAD", 1.7)
    plate(k, street(43.8, 3.8), Math.PI - 0.616, 'BANDON ROAD', 1.25)
    plate(k, street(102.6, 3.7), Math.PI - 0.616, "PILGRIM'S WAY", 1.3)
  },
}
export default bare
