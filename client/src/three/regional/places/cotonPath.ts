import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import type { Place } from '../placePainters'
import { along, pave } from '../placeParts'
import { hedgerow } from '../cotonHedge'
import { sapling, tuft } from '../ruralParts'
import { across, belt, beside, fence, lamps, post, returns } from './plans/cotonPath'

// Coton Path between the paved route to Forster Court and the old Cavendish.
// Surface, repair strip, tactile paving, fence, lamp and field trees:
// https://commons.wikimedia.org/wiki/File:Coton_Path_towards_Cambridge_-_geograph.org.uk_-_8364876.jpg (2 July 2026)
// Verge, hedge face and lamps:
// https://commons.wikimedia.org/wiki/File:Harcamlow_Way_-_geograph.org.uk_-_6438017.jpg (26 October 2018)
// Red-brown band, timber returns and round sign at the paved route:
// livecambridge.wordpress.com (26 September 2013)
// Hedge positions and heights: Environment Agency 1 m lidar, flight date not known.
// The path width of 4.1 m, the fence and lamp heights and the position of the
// tactile paving are scaled from the 2026 photograph. Lamp spacing, the band
// at the ramp and the tints are estimates. Temporary site fencing is left out.
// The surface is set out from the fence. It strays up to 0.7 m from the mapped line.
const south = -0.55,
  north = -4.65
// The ramp and the gate path run a little way below this surface.
const top = -0.002
const tarmac = 'asphalt:#c4b4a7',
  mapped = 'asphalt:#c6c1b7',
  patch = 'asphalt:#957e72',
  band = 'asphalt:#a2776b',
  buff = 'asphalt:#ecca9b',
  groove = 'marking:#7f6747',
  verge = 'grass:#85994f',
  mould = 'grass:#7a7350',
  straw = 'grass:#d3cb7c',
  stubble = 'grass:#b5ba69'
const steel = 'metal:#99a3a2',
  dark = 'metal:#2b2f31'
const blades = ['matte:#b8a56b', 'matte:#a4985c', 'matte:#8c9850', 'matte:#c4b37c']

// Ends of the wide surface and the tactile paving. Tapers beyond them end on
// the edges of the mapped ribbon.
const mouth = -1894,
  slabs = -1816.9,
  split = -1814.9
const westEdge: [Vec2, Vec2] = [
    [-1898.32, -485.68],
    [-1898.88, -482.84],
  ],
  eastEdge: [Vec2, Vec2] = [
    [-1809.31, -473.6],
    [-1809.69, -470.73],
  ]

/** Drape a strip along the path between two distances from the fence. */
const level = (k: Kit, from: number, to: number, r: Vec2, y: number, finish: string) =>
  pave(k, [...beside(from, to, r[0]), ...beside(to, from, r[1])], y, finish)

function surface(k: Kit) {
  pave(k, [...westEdge, across(mouth, south), across(mouth, north)], top, tarmac)
  level(k, mouth, slabs, [north, south], top, tarmac)
  pave(k, [across(split, north), across(split, south), eastEdge[1], eastEdge[0]], top, mapped)
  level(k, -1831, slabs, [north + 0.18, north + 0.6], top + 0.006, patch)
  // The path widens towards the gate of the old laboratory.
  pave(
    k,
    [
      across(-1826, north + 0.1),
      across(-1818.8, north + 0.1),
      across(-1820.4, north - 0.8),
      across(-1823.6, north - 0.8),
    ],
    -0.019,
    tarmac
  )
  // The mouth of the paved route, in the finish of its own ribbon.
  pave(
    k,
    [across(-1898.6, -3.6), across(-1891.3, north + 0.1), [-1893.75, -488], [-1896.9, -489.2]],
    -0.012,
    'flags:#e3dacc'
  )
  const [a, b] = westEdge
  pave(k, [a, across(mouth, north), across(mouth, north + 0.45), [a[0] + 0.1, a[1] + 0.45]], top + 0.006, band)
  level(k, mouth, -1890.2, [north, north + 0.45], top + 0.006, band)
  pave(k, [a, [a[0] + 0.45, a[1] + 0.09], [b[0] + 0.45, b[1] + 0.09], b], top + 0.007, band)
  level(k, -1879, -1870, [north, north + 0.45], top + 0.006, band)
}

/** Bars across the walking side and ribs along the cycling side. */
function tactile(k: Kit) {
  level(k, slabs, split, [north, south], top, buff)
  const middle = north + 1.75
  for (let x = slabs + 0.07; x < split - 0.03; x += 0.1)
    level(k, x, x + 0.028, [north + 0.03, middle - 0.03], top + 0.006, groove)
  for (let r = middle + 0.07; r < south - 0.03; r += 0.12)
    level(k, slabs, split, [r, r + 0.032], top + 0.006, groove)
}

function verges(k: Kit) {
  // Tuck the soft ground below every hard surface that meets it.
  level(k, -1905, -1732, [-5.5, -3.2], -0.032, verge)
  level(k, -1899, -1732, [-1.6, 0.3], -0.032, verge)
  level(k, -1900, -1732, [0.2, 3], -0.038, straw)
  level(k, -1900, -1732, [2.9, 6.5], -0.044, stubble)
  for (const [from, to, r] of [
    [-1924, -1906.5, -8.8],
    [-1888.6, -1880.8, -9],
    [-1867.4, -1825.8, -9],
    [-1818.6, -1732.8, -9],
  ])
    level(k, from, to, [r, -5.2], -0.04, mould)
  for (const [from, to, r] of [
    [-1893.2, -1886.6, -12],
    [-1859.6, -1836.4, -10.9],
    [-1816.2, -1797, -12.2],
  ])
    level(k, from, to, [r, -8.9], -0.04, mould)
}

/** Square posts with weathered tops and three rails between them. */
function postRail(k: Kit, line: Vec2[], wood: string, cap: string) {
  along(k, line, 1.8, (size, i, last) => {
    for (const y of [0.27, 0.6, 0.93]) k.box(0, y, 0, size, 0.1, 0.045, wood)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
      const h = 1.06 + ((i * 7) % 5) * 0.012
      k.box(x, h / 2 - 0.06, 0, 0.145, h + 0.12, 0.145, wood)
      k.cyl(x, h + 0.022, 0, 0.02, 0.103, 0.045, cap, 4, 0, Math.PI / 4)
    }
  })
}

/** Several stems from one root, leafy almost to the ground. */
function young(k: Kit, x: number, z: number, height: number, crown: number) {
  sapling(k, x, z, height, crown)
  sapling(k, x + 0.25, z + 0.1, height * 0.78, crown * 1.05)
  sapling(k, x - 0.2, z - 0.15, height * 0.5, crown)
}

function lamp(k: Kit, [x, z]: Vec2) {
  k.at(x, 0, z, 0.13, () => {
    k.cyl(0, 0.65, 0, 0.072, 0.078, 1.5, steel, 8)
    k.cyl(0, 1.46, 0, 0.045, 0.072, 0.12, steel, 8)
    k.cyl(0, 3.1, 0, 0.036, 0.045, 3.2, steel, 8)
    k.cyl(0, 4.77, 0, 0.05, 0.043, 0.2, dark, 6)
    k.rod(0, 4.84, 0, 0, 4.9, 0.14, 0.05, dark, 6)
    k.box(0, 4.91, 0.3, 0.21, 0.075, 0.44, dark, -0.06)
    k.box(0, 4.868, 0.35, 0.15, 0.012, 0.28, '#d9d3bd', -0.06)
  })
}

/** Route for cycles and people, on both faces of one post. */
function sharedSign(k: Kit, [x, z]: Vec2) {
  const white = '#eef0ee'
  k.at(x, 0, z, 0.9, () => {
    k.cyl(0, 1.3, 0, 0.042, 0.042, 2.8, steel, 10)
    k.cyl(0, 2.71, 0, 0.048, 0.048, 0.03, dark, 10)
    for (const turn of [0, Math.PI])
      k.at(0, 2.36, 0, turn, () => {
        k.cyl(0, 0, 0.056, 0.225, 0.225, 0.014, white, 20, Math.PI / 2)
        k.cyl(0, 0, 0.06, 0.212, 0.212, 0.016, 'enamel:#1f4f9c', 20, Math.PI / 2)
        for (const u of [-0.07, 0.07]) {
          k.cyl(u, 0.065, 0.069, 0.046, 0.046, 0.006, white, 10, Math.PI / 2)
          k.cyl(u, 0.065, 0.071, 0.034, 0.034, 0.006, 'enamel:#1f4f9c', 10, Math.PI / 2)
        }
        const bars: [number, number, number, number][] = [
          [-0.07, 0.065, -0.03, 0.13],
          [-0.03, 0.13, 0.05, 0.13],
          [0.07, 0.065, 0.045, 0.15],
          [-0.005, 0.065, 0.05, 0.13],
          [-0.005, 0.065, -0.035, 0.145],
        ]
        for (const [a, b, c, d] of bars) k.rod(a, b, 0.074, c, d, 0.074, 0.006, white, 4)
        for (const [u, size] of [
          [0.03, 1],
          [-0.045, 0.62],
        ]) {
          k.cyl(
            u,
            -0.155 + 0.137 * size,
            0.071,
            0.014 * size + 0.003,
            0.014 * size + 0.003,
            0.006,
            white,
            8,
            Math.PI / 2
          )
          k.box(u, -0.155 + 0.085 * size, 0.071, 0.04 * size, 0.07 * size, 0.006, white)
          k.box(u, -0.155 + 0.028 * size, 0.071, 0.028 * size, 0.056 * size, 0.006, white)
        }
      })
  })
}

const place: Place = {
  at: [-1828, -476],
  reach: 102,
  *paint(k) {
    verges(k)
    yield
    surface(k)
    tactile(k)
    yield
    for (const [r, stations] of belt) {
      hedgerow(
        k,
        stations.map(([x, height, depth]) => [...across(x, r), height, depth])
      )
      yield
    }
    postRail(k, fence, 'matte:#64574a', 'matte:#8f867a')
    for (const line of returns) postRail(k, line, 'wood:#93866f', 'wood:#a99f90')
    yield
    terrain(k, () => {
      for (const p of lamps) lamp(k, p)
      sharedSign(k, post)
    })
    yield
    const rand = rng(1215537393)
    for (let x = -1898; x < -1733; x += 0.55) {
      const [u, v] = across(x + rand(0.4), rand(1) - 0.42)
      tuft(k, u, v, 0.3 + rand(0.4), blades[Math.floor(rand(4))])
    }
    yield
    for (let x = -1898; x < -1733; x += 1) {
      const [u, v] = across(x + rand(0.7), 0.6 + rand(4.6))
      tuft(k, u, v, 0.5 + rand(0.35), blades[Math.floor(rand(4))])
    }
    yield
    // Young growth against the fence, then two bushes out in the field.
    for (const [x, r, height, crown] of [
      [-1849.6, 2.6, 2.6, 2],
      [-1823.4, 2.4, 2.4, 2.2],
      [-1806, 1.3, 4.8, 2.7],
      [-1802, 1.9, 4.6, 2.6],
      [-1799.4, 1.6, 4.5, 2.6],
      [-1783.6, 1.4, 5.8, 3.2],
      [-1757, 1.8, 3.6, 2.4],
    ])
      young(k, ...across(x, r), height, crown)
    young(k, -1847.5, -440, 6.4, 4.6)
    young(k, -1735, -416.5, 5.1, 3.8)
    // Trees north of the hedge, by the way in to the old laboratory.
    for (const [x, z, height, crown] of [
      [-1744.5, -476, 6.4, 4],
      [-1738, -480.5, 6.7, 3.8],
      [-1732, -479.5, 6.5, 4],
    ])
      sapling(k, x, z, height, crown)
  },
}
export default place
