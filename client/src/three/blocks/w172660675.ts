import type { Vec2 } from '../../geo'
import { rigid, terrain, type Kit } from '../kit'
import { bush } from '../regional/castleEndGround'
import { paintHall, white, type Side } from '../regional/boardedHalls'
import { paintBirch } from '../regional/birchVerges'
import { birches, roadside, roadsideYaw, shrubs } from '../regional/lichfieldPlan'
import { letterBox } from '../regional/millFixtures'
import type { BuildingDetail } from './types'

// Lichfield Road Community Hall, about 1970. The outer walls are the high
// ones and the roof falls from both to a valley 7.3 m from the road side.
// The 2022 surface gives 4.5 m, 3.1 m and 4 m. Openings are read from
// photographs of all four sides.
// https://www.geograph.org.uk/photo/7729869 (road side and south-east, March 2024)
// https://www.geograph.org.uk/photo/5005866 (north-west and road side, June 2016)
// https://www.geograph.org.uk/photo/7716014 (north-east, February 2024)
// https://www.cambridge.gov.uk/lichfield-community-hall (north-east entrance, undated)
const pipe = '#3c4040'

function nameBoard(k: Kit) {
  const x = 3.15,
    y = 2.7
  k.box(x, y, 0.02, 1.42, 0.38, 0.03, '#e6e8e6')
  const style = { font: 'Georgia,serif', weight: 600, border: false, pixelsPerMetre: 420, tracking: 0.03 }
  k.sign(x, y + 0.08, 0.038, 1.32, 0.17, 'LICHFIELD COMMUNITY', '#e6e8e6', '#5d6263', 0, {
    ...style,
    height: 0.72,
  })
  k.sign(x, y - 0.09, 0.038, 0.5, 0.15, 'HALL', '#e6e8e6', '#5d6263', 0, { ...style, height: 0.74 })
  for (const s of [-1, 1]) k.box(x + s * 0.44, y - 0.09, 0.037, 0.24, 0.012, 0.004, '#8b9091')
}

// A blue notice board with papers, letter box, lamp and door closers.
function entrance(k: Kit, w: number) {
  const x = w - 0.62
  k.box(x, 1.55, 0.03, 0.76, 0.98, 0.06, '#b9bcbc')
  k.box(x, 1.55, 0.063, 0.68, 0.9, 0.012, '#3f5697')
  const papers: [number, number, number, number, string][] = [
    [-0.18, 0.27, 0.2, 0.28, '#eceae0'],
    [0.07, 0.29, 0.17, 0.24, '#e4e6e8'],
    [0.24, 0.24, 0.13, 0.19, '#efe3b4'],
    [-0.19, -0.07, 0.19, 0.27, '#9fc3b8'],
    [0.05, -0.05, 0.2, 0.29, '#f0efe9'],
    [0.24, -0.1, 0.12, 0.2, '#d9b9a2'],
    [-0.13, -0.33, 0.29, 0.17, '#b6538c'],
    [0.17, -0.33, 0.23, 0.16, '#eeece2'],
  ]
  for (const [u, v, a, b, tint] of papers) k.box(x + u, 1.55 + v, 0.071, a, b, 0.004, tint)
  k.box(x - 2.85, 1.42, 0.07, 0.36, 0.3, 0.14, '#26282a')
  k.box(x - 2.85, 1.58, 0.075, 0.38, 0.04, 0.17, '#1e2021')
  k.box(x - 1.3, 2.32, 0.05, 0.34, 0.1, 0.1, '#e9ebe8')
  k.box(x - 1.72, 2.46, 0.015, 0.24, 0.2, 0.02, '#d8bf3a')
}

const fixed = (k: Kit, x: number, z: number, yaw: number, paint: () => void) =>
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
// Pillar box, litter bin and two cabinets on the grass beside the road.
function roadsideThings(k: Kit) {
  for (const {
    kind,
    at: [x, z],
    wide: w,
    high: h,
  } of roadside)
    fixed(k, x, z, roadsideYaw, () => {
      if (kind === 'pillar') return letterBox(k, false)
      if (kind === 'bin') {
        k.box(0, h / 2 - 0.05, 0, w, h, w, '#25282a')
        k.box(0, h - 0.17, w / 2, w - 0.12, 0.16, 0.012, '#0f1011')
        k.box(0, h - 0.02, 0, w + 0.05, 0.06, w + 0.05, '#303436')
      } else if (kind === 'grey') {
        k.box(0, h / 2 - 0.05, 0, w, h, 0.5, '#a3968e')
        k.box(0, h - 0.03, 0, w + 0.03, 0.06, 0.53, '#afa39b')
        // Louvres
        for (let i = 0; i < 9; i++) k.box(0, 0.12 + i * 0.075, 0.253, w - 0.1, 0.02, 0.012, '#7f746d')
        k.box(0, h / 2 - 0.02, 0.256, 0.018, h - 0.14, 0.014, '#7f746d')
      } else {
        k.box(0, h / 2 - 0.05, 0, w, h, 0.42, '#24472f')
        k.box(0, h - 0.02, 0, w + 0.05, 0.05, 0.47, '#2b5237')
        k.box(0, h / 2, 0.213, 0.012, h - 0.16, 0.01, '#152c1d')
        k.box(0, 0.01, 0.35, w + 0.3, 0.05, 0.6, '#b9b5aa')
      }
    })
}

const sides: Side[] = [
  // South-east, along the path
  {
    roof: [
      [0, 4.5],
      [7.3, 3.1],
      [12.7, 4],
    ],
    windows: [
      { x: 2.15, w: 0.95, lights: 1, top: true },
      { x: 5.05, w: 2.05, lights: 2, top: true },
      { x: 8.55, w: 0.95, lights: 1, top: true },
    ],
  },
  // North-east, facing the matching building
  {
    raised: true,
    roof: [
      [0, 4],
      [12.7, 4],
    ],
    windows: [
      { x: 5.9, w: 1.82, low: 1.05, lights: 2 },
      { x: 8.62, w: 1.12, lights: 1, top: true },
    ],
    doors: [
      { x: 2.1, w: 1.78, kind: 'panelled' },
      { x: 10.72, w: 1.6, kind: 'glazed' },
    ],
    more(k, w) {
      entrance(k, w)
      k.box(4.55, 2.02, 0.012, 0.15, 0.16, 0.03, '#7b4335')
      k.cyl(5.1, 3.32, 0.09, 0.07, 0.07, 0.07, white, 10, Math.PI / 2)
    },
  },
  // North-west, facing the parking spaces
  {
    roof: [
      [0, 4],
      [5.4, 3.1],
      [12.8, 4.5],
    ],
    windows: [{ x: 7.3, w: 0.86, lights: 1, top: true }],
    more(k) {
      // The valley drains into a pipe on this side.
      k.box(5.4, 3.02, 0.12, 0.26, 0.2, 0.18, pipe)
      k.cyl(5.4, 1.5, 0.09, 0.04, 0.04, 2.9, pipe, 7)
      k.cyl(4.5, 1.28, 0.06, 0.02, 0.02, 2.2, '#b9b6ab', 6)
      k.box(4.35, 2.2, 0.08, 0.2, 0.07, 0.12, white)
    },
  },
  // South-west, towards the road
  {
    raised: true,
    roof: [
      [0, 4.5],
      [12.75, 4.5],
    ],
    windows: [
      { x: 1.44, w: 1.18, lights: 1, top: true },
      { x: 5.42, w: 2.36, lights: 2, top: true },
    ],
    doors: [{ x: 10.25, w: 1.76, kind: 'panelled' }],
    more(k) {
      nameBoard(k)
      k.box(5.25, 3.58, 0.05, 0.22, 0.24, 0.06, '#5a5551')
    },
  },
]

const model: BuildingDetail = {
  id: 'w172660675',
  name: 'Lichfield Road Community Hall',
  aliases: ['Lichfield Hall', 'Lichfield Community Hall'],
  view: [2342.9, 1630.4, 2358.9, 1626.7, 2.1],
  mass(k, site) {
    paintHall(k, site, sides, 0)
    if (k.scope === 'building') return true
    terrain(k, () => {
      // Tarmac runs up from the path between the two buildings and round
      // to the parking spaces. Its outer edge is an estimate.
      const paths: Vec2[][] = [
        [
          [2373.1, 1626.3],
          [2373.9, 1628.4],
          [2378.4, 1626.3],
          [2376.4, 1618.2],
          [2374.5, 1616.2],
        ],
        [
          [2373.1, 1626.3],
          [2374.5, 1616.2],
          [2367.6, 1603.4],
          [2361.1, 1603.4],
          [2367.1, 1615.1],
        ],
        [
          [2367.1, 1615.1],
          [2361.1, 1603.4],
          [2349.8, 1609.4],
          [2355.8, 1621.1],
        ],
        [
          [2340.9, 1627.8],
          [2345.2, 1630.5],
          [2355, 1619.6],
          [2350.8, 1611.4],
        ],
      ]
      for (const ring of paths) k.convexGround(ring, -0.012, 'asphalt:#c6c1b7')
      // Clipped shrubs beside both doors.
      for (const shrub of shrubs) bush(k, ...shrub)
      roadsideThings(k)
      for (const birch of birches) paintBirch(k, ...birch)
    })
    return true
  },
}
export default model
