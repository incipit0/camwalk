import { visibleWall } from './CitySurface'
import { city, type Vec2 } from '../geo'
import { groundBase } from './groundBase'
import { coreLawns } from './coreLawns'
import { marketPaving } from './MarketPaving'
import { plane } from './Architecture'
import { along, coreRoads } from './coreRoads'
import { bicycle, bikeRacks } from './furniture'
import { fixtures, streetObstacles, surveyedLamps } from './fixtures'
import { sidneyLights, sidneyPaving, sidneyWear } from './SidneyPaving'
import { shoppingStreets } from './ShoppingStreets'
import { senatePassage } from './SenatePassage'
import { eastPaving } from './EastPaving'
import { northPaving } from './NorthPaving'
import { westPaving, boundaryBoards } from './WestPaving'
import { southPaving } from './SouthPaving'
import { wayfinding } from './Wayfinding'
import { absolute, rigid, type Kit } from './kit'
import { walkHeight } from './walkHeight'
import { camWater } from './terrainMesh'
import { fenceRails } from './terrainRails'
import { makeShelter } from './surfaceWear'
import { walks } from './coveredWalks'
import { xuPaths } from './XuPaths'
import { collegeGateSpan } from './collegeGates'
import { johnsBoundary } from './regional/johnsIronwork'
import { paradeForecourt, paradeWall } from './ParadeWall'
import { paradeCovers, paradeWear } from './ParadePaving'

const metal = 'metal:#363a38'
const stone = 'stone:#e7ddcf'
const slate = '#3c3a37'

// Keep the cap on its surveyed chord. Sample both faces every half
// metre, allowing 2 cm between samples below the 10 cm ground recess.
function wallFooting(k: Kit, width: number) {
  const half = width < 1 ? 0 : width / 2 // Kit centres short boxes
  const left = k.ground(-half, 0)
  const rise = k.ground(half, 0) - left
  const n = Math.ceil(width * 2)
  let sag = 0
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const x = width * (t - 0.5)
    const low = Math.min(k.ground(x, -0.1475), k.ground(x, 0.1475))
    sag = Math.max(sag, left + t * rise - low)
  }
  return sag + 0.12
}

export function ground(k: Kit) {
  k.tileGround = true
  groundBase(k)
  for (const f of city.plazas) {
    if (f.id === 'r8117433') {
      const { apron, lip } = marketPaving(k, f)
      plane(k, apron, lip, 'setts:#b7a39e')
    } else plane(k, f, -0.059, f.id === 'w674008067' ? 'york:#d1cbc0' : 'pavement:#e6dcc9')
  }
  coreLawns(k)
  for (const f of city.grass) if (f.id === 'w229900115') plane(k, f, -0.04, 'aggregate:#ac9177')
  let gardenEdges: Vec2[][] = []
  coreRoads(k, (points) => {
    gardenEdges = xuPaths(k, points)
  })
  paradeForecourt(k)
  paradeCovers(k)
  southPaving(k)
  eastPaving(k)
  northPaving(k)
  westPaving(k)
  shoppingStreets(k)
  senatePassage(k)
  sidneyPaving(k)
  makeShelter((line) => {
    paradeWear(line)
    sidneyWear(line)
    for (const edge of gardenEdges) for (let i = 1; i < edge.length; i++) line(edge[i - 1], edge[i], 0.67, 189)
    for (const [x, z, u, v] of k.kerbs()) line([x, z], [u, v], 0.72, 138)
    for (const f of city.walls.filter(visibleWall)) along(f, (a, b) => line(a, b, 0.95, 174))
    for (const f of city.buildings)
      for (const ring of [walks[f.id]?.lower ?? f.points, ...(f.holes ?? [])]) {
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length]
          line(a, b, 2.85, 95)
          line(a, b, 1.06, 242)
        })
      }
    for (const { pos, r } of streetObstacles) line(pos, pos, r + 0.53, 173)
  })
  for (const f of city.water) {
    const paint = () => plane(k, f, -0.015, 'water:#365854')
    if (camWater(f)) absolute(k, paint)
    else paint()
  }
  for (const f of city.walls) {
    if (!visibleWall(f)) continue
    // Detailed college masonry uses the same collision lines.
    if (f.id === 'w147458665' || f.id === 'w147458667') continue
    if (f.id === 'w137017535') continue // Gate of Honour and flanking walls, w137017447
    const low = f.id === 'w95406723' || f.id === 'w95406726'
    const fence = f.tags.barrier === 'fence'
    const edward = f.id === 'w134521039' || f.id === 'w134521031'
    const h = edward ? 0.837 : Math.min(2.3, parseFloat(f.tags.height) || 1.48)
    along(f, (a, b, w, yaw) => {
      if (f.id === 'w4273267' && a[1] > -424 && a[0] < 153) return
      if (f.id === 'w134521031' && Math.max(a[0], b[0]) > 82) return
      if (f.id === 'w166139327') return
      if (f.id === 'w158932507') return johnsBoundary(k, a, b, w, yaw)
      if (collegeGateSpan(k, f, a, b, w, yaw)) return
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
        if (f.id === 'w137041095')
          return boundaryBoards(k, w, Math.min(a[1], b[1]) > 115 && a[1] - b[1] > 50 && a[1] < 190)
        // St Botolph's west boundary is open ironwork. The brick return
        // belongs to the same survey way. Historic England 1126050.
        const churchyard = f.id === 'w157558420' || f.id === 'w1193313883'
        if (churchyard || (f.id === 'w133550242' && Math.abs(a[0] - b[0]) < 4)) {
          const iron = 'metal:#303535'
          k.box(0, 0.106, 0, w, 0.212, 0.362, 'portland:#b6ab9a')
          k.box(0, 0.244, 0, w, 0.075, 0.414, 'portland:#d2c6b0')
          for (const y of [0.39, 1.276]) k.box(0, y, 0, w, 0.037, 0.065, iron)
          const bays = Math.max(1, Math.round(w / 2.6))
          const bars = Math.max(2, Math.round(w / bays / 0.162))
          for (let i = 0; i <= bays * bars; i++) {
            const x = w * (i / (bays * bars) - 0.5)
            if (i % bars === 0) {
              k.cyl(x, 0.874, 0, 0.046, 0.061, 1.25, iron, 8)
              k.cyl(x, 1.477, 0, 0.082, 0.065, 0.063, iron, 8)
              k.ball(x, 1.616, 0, 0.093, 0.12, 0.093, iron)
              k.cyl(x, 1.746, 0, 0.075, 0.047, 0.052, iron, 8)
            } else {
              k.box(x, 0.848, 0, 0.025, 1.14, 0.025, iron)
              k.cyl(x, 1.455, 0, 0.003, 0.034, 0.121, iron, 6)
            }
          }
        } else if (fence) {
          if (edward || (f.id === 'w134521036' && a[0] > 79 && b[0] < 47)) {
            const n = Math.ceil(w / 0.148)
            const top = edward ? h : 1.317
            for (const y of [0.461, top]) k.box(0, y, 0, w, 0.034, 0.042, metal)
            for (let i = 0; i < n; i++) {
              const x = w * (i / n - 0.5)
              k.box(x, top * 0.5 + 0.043, 0, 0.021, top + 0.071, 0.021, metal)
              if (!edward) k.cyl(x, top + 0.153, 0, 0.001, 0.032, 0.154, metal, 5)
            }
            return
          }
          fenceRails(k, a, b, h, metal, stone)
          const n = Math.ceil(w / (f.id === 'w229900115' ? 0.137 : 0.42))
          for (let i = 0; i < n; i++) k.box(-w / 2 + (i * w) / n, h / 2, 0, 0.032, h + 0.04, 0.032, metal)
        } else if (f.tags.barrier === 'hedge') k.box(0, 0.59, 0, w, 1.27, 0.44, 'grass:#50763c')
        else {
          if (low) return paradeWall(k, w)
          const botolph = f.id === 'w133550242'
          const finish = botolph
            ? 'stock:#9f927b'
            : f.tags.material === 'stone'
              ? 'rubble:#fdf6e7'
              : 'brick:#f8f3e9'
          const width = w + 0.045
          const depth = wallFooting(k, width)
          k.box(0, (h - depth) / 2, 0, width, h + depth, 0.295, finish)
          const n = botolph ? Math.ceil(w / 0.84) : 1
          for (let i = 0; i < n; i++) k.box(w * ((i + 0.5) / n - 0.5), h, 0, w / n - 0.009, 0.107, 0.42, stone)
        }
      })
    })
  }
}

export const lamps: Vec2[] = [
  ...surveyedLamps,
  ...sidneyLights,
  [1.94, -19],
  [4.1, -51.2],
  [9, -88.4],
  [14.1, -121],
  [28, -134],
  [28, -165.6],
  [125, -189],
  [84, -171],
]
// The bronze fluted posts and tubular glass were designed for Cambridge
// by Sir Albert Richardson (Historic England list entry 1400896).
function candle(k: Kit) {
  const bronze = 'metal:#514539'
  k.cyl(0, 0.32, 0, 0.113, 0.164, 0.793, bronze, 16)
  k.cyl(0, 2.239, 0, 0.053, 0.094, 3.23, bronze, 16)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const x = Math.sin(a),
      z = Math.cos(a)
    k.rod(0.089 * x, 0.75, 0.089 * z, 0.051 * x, 3.765, 0.051 * z, 0.009, bronze, 5)
  }
  for (const y of [0.125, 0.625, 0.777, 3.706, 3.786]) k.cyl(0, y, 0, 0.121, 0.129, 0.049, bronze, 16)
  k.cyl(0, 3.896, 0, 0.168, 0.077, 0.191, bronze, 16)
  k.cyl(0, 4.716, 0, 0.134, 0.134, 1.476, '!#fdf3da', 16)
  for (const y of [3.994, 5.438]) k.cyl(0, y, 0, 0.159, 0.159, 0.073, bronze, 16)
  k.cyl(0, 5.525, 0, 0.07, 0.151, 0.141, bronze, 16)
}

function post(k: Kit) {
  k.cyl(0, 0.29, 0, 0.112, 0.167, 0.67, metal)
  k.cyl(0, 2.25, 0, 0.054, 0.087, 3.68, metal)
  for (const y of [0.13, 0.5, 0.67, 0.74, 3.72, 3.95, 4.04])
    k.cyl(0, y, 0, y < 0.7 ? 0.14 : 0.085, y < 0.7 ? 0.16 : 0.105, 0.08, metal)
  k.cyl(0, 4.1, 0, 0.23, 0.085, 0.16, metal)
  k.cyl(0, 4.46, 0, 0.272, 0.195, 0.57, '!#f8dda4', 8)
  for (let n = 0; n < 8; n++)
    k.at(0, 0, 0, (n * Math.PI) / 4, () => k.rod(0, 4.16, 0.205, 0, 4.75, 0.278, 0.016, metal))
  k.cyl(0, 4.78, 0, 0.317, 0.317, 0.094, metal, 8)
  k.cyl(0, 4.95, 0, 0.061, 0.335, 0.29, metal, 8)
  k.ball(0, 5.14, 0, 0.055, 0.11, 0.055, metal)
}

function pillar(k: Kit) {
  const red = '#a81b13'
  k.cyl(0, 0.19, 0, 0.32, 0.34, 0.39, metal, 22)
  k.cyl(0, 0.87, 0, 0.305, 0.305, 1.04, red, 22)
  for (const y of [0.39, 1.37, 1.43]) k.cyl(0, y, 0, 0.335, 0.335, 0.055, red, 22)
  k.cyl(0, 1.484, 0, 0.17, 0.341, 0.104, red, 22)
  k.box(0, 1.214, 0.297, 0.37, 0.145, 0.087, red)
  k.box(0, 1.181, 0.345, 0.313, 0.054, 0.01, '#161417')
  k.box(0, 0.941, 0.295, 0.158, 0.232, 0.029, '#e3e1d1')
  k.sign(0, 1.29, 0.342, 0.267, 0.06, 'POST OFFICE', red, '#f6e8c4')
}

export function details(k: Kit) {
  wayfinding(k)
  fixtures(k, pillar)
  const at = (x: number, z: number, yaw: number, paint: () => void) =>
    rigid(k, walkHeight(x, z), () => k.at(x, 0, z, yaw, paint))
  for (const [x, z] of lamps) at(x, z, 0, () => (x < 30 && z < 0 ? candle(k) : post(k)))
  at(-10.28, -43.77, 1.8, () => pillar(k))
  for (const [x, z, count, angle] of bikeRacks) {
    for (let j = 0; j < count; j++) {
      const a = j * 2.09
      at(x - a * Math.sin(angle), z - a * Math.cos(angle), angle, () => {
        for (const v of [-0.33, 0.33]) k.rod(0, 0, v, 0, 0.78, v, 0.026, metal)
        k.rod(0, 0.78, -0.33, 0, 0.78, 0.33, 0.026, metal)
        if (j > 0)
          k.at(-0.19, 0, 0.075, j % 2 ? 3.2 : -0.07, () =>
            bicycle(k, [slate, '#605c58', '#5c312a', '#163a4d'][j % 4], j % 4 === 0)
          )
      })
    }
  }
  for (const [x, z] of [
    [3.68, -28.3],
    [2.32, -26.3],
    [1.94, -23.3],
    [5.38, -52.7],
    [5.69, -55.85],
    [14.5, -120.1],
    [15.35, -125.6],
  ]) {
    rigid(k, walkHeight(x, z), () => {
      k.cyl(x, 0.48, z, 0.068, 0.088, 0.97, metal)
      k.cyl(x, 0.825, z, 0.075, 0.075, 0.04, '#cecec1')
      k.ball(x, 0.969, z, 0.076, 0.064, 0.076, metal)
    })
  }
  // Cast-iron pavement covers and inset access panels.
  for (const [x, z] of [
    [56, -122],
    [99, -120],
    [-78, 201],
  ]) {
    rigid(k, walkHeight(x, z), () => {
      k.cyl(x, 0.016, z, 0.327, 0.327, 0.015, '#4d4b45', 32)
      for (let i = -4; i < 5; i++)
        k.box(x + i * 0.057, 0.026, z, 0.024, 0.01, 0.53 - Math.abs(i) * 0.043, '#32332f')
    })
  }
}
