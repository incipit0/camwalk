import { Color } from 'three'
import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { face } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import type { Place } from '../placePainters'
import { hedge, lampColumn, pave, type P3 } from '../placeParts'

// Lawns, paths and planting round the flats at Thornton Court, Girton.
// Open lawn, bed, wall shrubs, tarmac paths and the low board: Keith Edkins, 11
// February 2008, https://www.geograph.org.uk/photo/685535
// Trees, hedges and shrub belts: Environment Agency 1 m first-return surface
// (2022 composite). Paths: OpenStreetMap, 2025.
// Estimated: the tarmac footways of the Court road, which follow those of
// Thornton Road, the wording of the board, the paths to flats 1 to 8, 35 to 40 and
// 41 to 49, species, lamps and all planting since the survey.
const lawn = 'grass:#83ab5c',
  rough = 'grass:#6f8648',
  tarmac = 'asphalt:#a39d96',
  road = 'asphalt:#c0bcb3',
  footway = 'asphalt:#98948d',
  soil = 'aggregate:#76604d',
  white = '#eceae2'

// The road ribbons and raised footways cover its edges.
const grounds: Vec2[] = [
  [-1792, -2344.4],
  [-1756.4, -2407.5],
  [-1748.9, -2420.4],
  [-1760, -2428],
  [-1776, -2432],
  [-1786, -2433.5],
  [-1794, -2438.6],
  [-1816, -2450.8],
  [-1828, -2446],
  [-1837, -2438.5],
  [-1847.5, -2420],
  [-1848.5, -2377.5],
  [-1820.6, -2361.2],
]

/** An even strip along a line, mitred at its bends. */
function strip(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  const side = (s: number) =>
    line.map((p, i): Vec2 => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)]
      const u = length(a, p) ? [(p[0] - a[0]) / length(a, p), (p[1] - a[1]) / length(a, p)] : undefined
      const v = length(p, b) ? [(b[0] - p[0]) / length(p, b), (b[1] - p[1]) / length(p, b)] : undefined
      const [x, z] = u ?? v!,
        [X, Z] = v ?? u!
      const t = (s * width) / 2 / (1 + x * X + z * Z)
      return [p[0] - (z + Z) * t, p[1] + (x + X) * t]
    })
  pave(k, [...side(-1), ...side(1).reverse()], y, finish)
}

/** Shrub about as tall as its size. Small turned leaf clumps break up a rounded core. */
function shrub(k: Kit, x: number, z: number, size: number, tint: string, density = 75) {
  const shades = [0.86, 1.08, 0.94, 1.3].map(
    (light) => 'grass:#' + new Color(tint).multiplyScalar(light).getHexString()
  )
  // Centre, then radius across and height, as parts of the size. The ground
  // cuts each lobe near its widest part, so that the shrub does not stand on a point.
  const lobes = [
    [0, 0.34, 0, 0.44, 0.61],
    [0.3, 0.2, 0.15, 0.33, 0.45],
    [-0.29, 0.18, -0.17, 0.35, 0.41],
  ].slice(0, size > 0.7 ? 3 : 1)
  const clumps = Math.round(30 + density * size),
    leaf = 0.05 + size * 0.02
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, (x * 7 + z * 3) % 6, () => {
      for (const [u, y, v, r, h] of lobes)
        k.ball(u * size, y * size, v * size, r * size, h * size, r * size, shades[0])
      for (let i = 0; i < clumps; i++) {
        // Half the clumps cover the crown. Each stands on its lobe.
        const [u0, y0, v0, r0, h0] = lobes[i % 2 ? (i >> 1) % lobes.length : 0]
        const a = i * 2.39996,
          up = 1 - (1.4 * (i + 0.5)) / clumps,
          ring = Math.sqrt(1 - up * up),
          turn = i * 1.93
        const [c, d] = [Math.cos(a), Math.sin(a)]
        const at = (u: number, v: number, out: number): P3 => {
          const across = leaf * (u * Math.cos(turn) - v * Math.sin(turn)),
            along = leaf * (u * Math.sin(turn) + v * Math.cos(turn)),
            r = ring * (r0 * size * 0.95 + out * leaf) - up * along
          return [
            u0 * size + c * r - d * across,
            y0 * size + up * (h0 * size * 0.95 + out * leaf) + ring * along,
            v0 * size + d * r + c * across,
          ]
        }
        const base = at(0, -1.1, -0.3),
          tip = at(0.2, 1.3, 0.9),
          ink = shades[1 + (i % 3)]
        k.tri(base, tip, at(0.9, 0.1, 0.25), ink)
        k.tri(base, at(-0.9, 0, 0.25), tip, ink)
      }
    })
  )
}

/** Clipped dwarf conifer. */
function conifer(k: Kit, x: number, z: number, height: number) {
  terrain(k, () => k.ball(x, height * 0.45, z, height * 0.24, height * 0.55, height * 0.23, 'grass:#4b6e43'))
}

/** Uneven belt of tall shrubs over rough ground. */
function belt(k: Kit, line: Vec2[], width: number, low: number, high: number) {
  strip(k, line, width, -0.038, rough)
  const greens = ['#4f7040', '#62813f', '#557548', '#718a4b']
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      n = Math.round(length(a, b) / 3.6)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        n0 = i * 5 + j * 3
      const size = low + ((n0 % 7) / 6) * (high - low),
        shift = ((n0 % 3) - 1) * 0.3
      shrub(k, a[0] + (b[0] - a[0]) * t + shift, a[1] + (b[1] - a[1]) * t - shift, size, greens[n0 % 4], 45)
    }
  })
}

/** Kidney-shaped bed of low shrubs on the front lawn. */
function kidney(k: Kit) {
  const [x, z, turn] = [-1789.4, -2371.4, 0.62]
  const at = (u: number, v: number): Vec2 => [
    x + u * Math.cos(turn) + v * Math.sin(turn),
    z - u * Math.sin(turn) + v * Math.cos(turn),
  ]
  const edge = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2,
      u = Math.cos(a) * 2.9
    // One long side bends inwards.
    return at(u, Math.sin(a) * 1.05 + 0.055 * u * u)
  })
  pave(k, edge, -0.03, soil)
  const low: [number, number, number, string][] = [
    [-2.2, 0.3, 0.55, '#7f8f86'],
    [-1.5, -0.3, 0.45, '#8f4a43'],
    [-0.9, 0.35, 0.6, '#6d8450'],
    [-0.2, -0.4, 0.4, '#8c9a62'],
    [0.5, 0.3, 0.5, '#6f7f5a'],
    [1.2, -0.2, 0.55, '#96855c'],
    [1.7, 0.6, 0.45, '#6d8450'],
    [2.3, 0.3, 0.5, '#7f8f86'],
  ]
  for (const [u, v, size, tint] of low) shrub(k, ...at(u, v), size, tint)
  shrub(k, ...at(0.9, 1), 0.95, '#8ba05c')
}

function board(k: Kit) {
  terrain(k, () =>
    k.at(-1782.6, 0, -2374.5, Math.atan2(0.8655, 0.5009), () => {
      for (const s of [-1, 1]) k.box(s * 0.42, 0.34, -0.03, 0.08, 0.98, 0.06, 'portland:#cfc9ba')
      k.box(0, 0.68, 0.015, 1.15, 0.3, 0.03, white)
      k.sign(0, 0.68, 0.036, 1.08, 0.2, 'THORNTON COURT', white, '#25282a', 0, {
        border: false,
        weight: 700,
        font: 'Arial,sans-serif',
      })
    })
  )
}

const place: Place = {
  at: [-1800, -2395],
  reach: 62,
  ribbon(k, f, index, section) {
    const { point, half } = section,
      street = f.tags.highway === 'residential',
      [y, finish] = street ? [-0.009, road] : [-0.021, tarmac]
    const [a, b, c, d] = [point(0, -half, y), point(0, half, y), point(1, half, y), point(1, -half, y)]
    k.tri(a, b, c, finish)
    k.tri(a, c, d, finish)
    if (street) {
      // The usual raised footways and kerbs, with tarmac in place of the flags
      const paving = {
        tri: (...[p, q, r, tint, uv]: Parameters<Kit['tri']>) =>
          face(k, p, q, r, tint.startsWith('pavement') ? footway : tint, uv),
        groundWall: (...wall: Parameters<Kit['groundWall']>) => k.groundWall(...wall),
      }
      for (const side of [-1, 1]) {
        raisedFootway(f, index, side, section, paving)
        // The footway drops below the road at junctions. Close the step between them.
        const edge = [
          [side, -0.05],
          [side, y],
          [-side, y],
          [-side, -0.05],
        ].map(([end, h]) => point(end < 0 ? 0 : 1, side * half, h)) as [P3, P3, P3, P3]
        k.groundWall(...edge, finish)
      }
      return
    }
    // This line stops at the side wall. Carry the tarmac on to the door.
    if (f.id === 'w1497383834')
      k.convexGround(
        [
          [-1791.75, -2389.1],
          [-1792.6, -2384.4],
          [-1790.9, -2383.9],
          [-1790.2, -2388.8],
        ],
        -0.027,
        tarmac
      )
  },
  *paint(k) {
    pave(k, grounds, -0.046, lawn)
    yield
    // Links to the other three doors.
    strip(
      k,
      [
        [-1776.2, -2409],
        [-1777.1, -2403.7],
        [-1761.4, -2396.4],
      ],
      1.5,
      -0.027,
      tarmac
    )
    strip(
      k,
      [
        [-1811.7, -2413.4],
        [-1815.5, -2414.6],
        [-1816.9, -2412.9],
      ],
      1.5,
      -0.027,
      tarmac
    )
    strip(
      k,
      [
        [-1811.4, -2413.6],
        [-1811.2, -2426.6],
        [-1812.95, -2431.4],
      ],
      1.5,
      -0.033,
      tarmac
    )
    kidney(k)
    board(k)
    yield
    // Against the gable and the long wall on the road side.
    strip(
      k,
      [
        [-1791.9, -2360.4],
        [-1790.9, -2365.4],
      ],
      1.2,
      -0.032,
      soil
    )
    conifer(k, -1791.95, -2361.2, 1.25)
    conifer(k, -1791.2, -2365, 1.7)
    shrub(k, -1791.7, -2362.5, 0.8, '#6b8a4a')
    shrub(k, -1791.4, -2363.8, 0.95, '#5f7d48')
    shrub(k, -1792.1, -2382.2, 1.7, '#5a7d3f')
    shrub(k, -1792.35, -2380.6, 1.35, '#3f6238')
    // Evergreens and a copper shrub in front of the blank tower.
    pave(
      k,
      [
        [-1790.3, -2388.7],
        [-1786.6, -2388.1],
        [-1786.6, -2385.6],
        [-1789.9, -2385.2],
      ],
      -0.032,
      soil
    )
    shrub(k, -1787.9, -2387.1, 2.5, '#46653a')
    shrub(k, -1789.5, -2387.3, 1.8, '#8d5340')
    shrub(k, -1788.9, -2386, 1.35, '#93a466')
    for (const [x, z, size] of [
      [-1799, -2352.6, 2],
      [-1797, -2352.1, 2.5],
      [-1795.1, -2351.9, 2.1],
    ])
      shrub(k, x, z, size, '#3d5b34')
    yield
    hedge(
      k,
      [
        [-1814, -2450],
        [-1794, -2439],
      ],
      1.7,
      0.9
    )
    hedge(
      k,
      [
        [-1804.8, -2419.4],
        [-1800.6, -2422.8],
      ],
      1,
      0.7
    )
    for (const [x, z, size, tint] of [
      [-1818.8, -2405.4, 1.3, '#5d7f45'],
      [-1816.4, -2406.6, 1.6, '#4f7040'],
      [-1813.4, -2405.9, 1.2, '#7a8f4e'],
      [-1814.6, -2400.6, 1, '#5d7f45'],
      [-1807.6, -2417.2, 1.1, '#62813f'],
      [-1802.4, -2425, 0.9, '#7a8f4e'],
    ] as const)
      shrub(k, x, z, size, tint)
    yield
    belt(
      k,
      [
        [-1793.7, -2346.4],
        [-1819.7, -2361.95],
        [-1846, -2376.05],
      ],
      2.4,
      1.7,
      2.6
    )
    yield
    belt(
      k,
      [
        [-1846.6, -2380],
        [-1846.2, -2398],
        [-1844.6, -2412],
        [-1839.6, -2430],
        [-1837.6, -2437.5],
      ],
      3.6,
      2,
      3.6
    )
    lampColumn(k, -1790.1, -2418.7, -2.465, 5)
    lampColumn(k, -1758.2, -2421.4, -0.633, 5)
  },
}
export default place
