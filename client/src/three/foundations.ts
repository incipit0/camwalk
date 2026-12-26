import { bridgeSection, terrainHeight } from '@camwalk/shared'
import { city, type Feature, type Vec2 } from '../geo'

// A survey grid underneath a roof is an interpolation. Use the public
// threshold for a long frontage, particularly where it backs onto the Cam.
// These IDs also anchor the separate photo meshes and door furniture.
const entrances: Record<string, Vec2> = {
  // Market Hill. Use the mapped Guildhall door and the shop frontage.
  w5094872: [118.16, -112.85],
  w1211948490: [137.75, -151.535],
  // Sidney Street. Sample the surveyed street faces, not their long
  // rear wings. A shared floor serves each continuous shop arcade.
  w147456527: [154.16, -375.82],
  w147456529: [186.96, -323.145],
  w1288648590: [195.85, -289.18],
  w1288648567: [189.7, -300.31],
  w1288648566: [178.8, -317.095],
  w1288648579: [174.67, -324.5],
  w1288648576: [165.495, -324.61],
  w166139209: [167.56, -336.245],
  w13864475: [153, -359.14],
  r2214089: [125.6, -409.26],
  w1047150807: [231.89, -222.66],
  w229676052: [244.515, -194.91],
  w229676053: [258.36, -171.355],
  w1211951045: [224.545, -198.49],
  w229676051: [234.32, -181.06],
  // Trinity Street frontage midpoints. The college courts behind the
  // west row fall towards the river.
  w1288738592: [44.9, -267.34],
  w1288738589: [48.615, -298.29],
  w1288738585: [47.805, -307.335],
  w1288648586: [45.85, -348.17],
  w1288648571: [54.39, -290.755],
  w1288648583: [53.15, -281.165],
  w1288644220: [52.78, -268.805],
  w1288738595: [47.565, -279.52],
  w1288738586: [48.57, -288.195],
  w1288738591: [45.905, -315.2],
  w148880401: [12.85, 26.84],
  w131662305: [83.42, 58.7],
  w119569820: [83.42, 58.7],
  w148880402: [73.84, 49.05],
  w134519864: [9, 3.05],
  w134519859: [9.34, -4],
  w134519868: [9.92, -11.8],
  w134519870: [12.845, -21.38],
  w134519861: [15.68, -30.795],
  w134519860: [16.305, -38.125],
  w134519862: [17.18, -46.065],
  w134519873: [18.49, -55.925],
  w134519874: [8.94, 16.52],
  w134519867: [29.28, 10.555],
  w149032866: [39.315, 6.435],
  w134519866: [53.48, -0.43],
  w149032883: [70.31, -9.18],
  w134521110: [61.53, 2.785],
  w134521108: [63.92, 12.362],
  w134521042: [50.16, 18.26],
  w1095395397: [77.9, -0.59],
  w164708972: [-17.705, -38.375],
  w164848633: [-65.5, -87.075],
  // Chesterton Road. Use the street doors and the foot of No. 22's steps.
  // The backs of the pub and former cinema slope away towards the Cam.
  w110256317: [408.195, -1082.062],
  w110256311: [428.8, -1090.45],
  w175094997: [465.145, -1102.509],
  // Mill Road 92–102A. One surveyed party line anchors the continuous
  // ridge and eaves. The paving below still follows the full frontage.
  w134995431: [1447.6, 511.1],
  w134995426: [1447.6, 511.1],
  w134995430: [1447.6, 511.1],
  w134995424: [1447.6, 511.1],
  w134995429: [1447.6, 511.1],
  // Beagle Road. Use the shared door beside the drive (w1575582589).
  // The long rear wing pulls the median below the passage by 0.64 m.
  w1186053692: [-1146.76, -1994.59],
}

// Inferred ground floors in metres over the lower river. The DTM drops
// through deck edges and undercuts the waterfront masonry in these cells.
const quays: Record<string, number> = {
  w136330945: 3, // The Anchor, Silver Street door
  w136330946: 1.72, // The Mill, north-west corner
  w148215562: bridgeSection({ id: 'w148215555' }).height(1), // President’s Lodge, east threshold
  w148215550: 3, // Essex Building
  w148215563: 3.1, // south range, street tower
  r1999159: 1.87, // Cripps Building
}

// Streamed terraces can supply a world-space roof height to Pip without
// loading their visual model with the player.
export const roofProfiles = new WeakMap<Feature, (x: number, z: number) => number | undefined>()
const levels = new WeakMap<Feature, number>()
const core = new Map(city.buildings.map((f) => [f.id, f]))

/** Keep roofs and their joinery rigid. Only the foundation extends into the slope. */
export function foundationLevel(site: Feature): number {
  const known = levels.get(site)
  if (known !== undefined) return known
  const door = entrances[site.id]
  let y = quays[site.id]
  if (y === undefined) {
    if (door) y = terrainHeight(...door)
    else {
      const samples = site.points.map(([x, z]) => terrainHeight(x, z)).sort((a, b) => a - b)
      const mid = samples.length >>> 1
      y = (samples[mid] + samples[(samples.length - 1) >>> 1]) * 0.5
    }
  }
  levels.set(site, y)
  return y
}

export function buildingLevel(id: string) {
  const site = core.get(id)
  if (site) return foundationLevel(site)
  const door = entrances[id]
  if (door) return terrainHeight(...door)
  if (quays[id] !== undefined) return quays[id]
  throw new Error('Missing terrain anchor for ' + id)
}

// Sample the sill along a wall, not just at the corners. A descending
// street can pass below the authored plinth half way along a long range.
export function wallProfile(a: Vec2, b: Vec2, level: number, base: number) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)
  let low = 0,
    high = 0
  for (let i = 0; i <= steps; ++i) {
    const t = steps ? i / steps : 0
    const y = terrainHeight(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])) - level
    low = Math.min(low, y)
    high = Math.max(high, y)
  }
  return { base: Math.min(base, low - 0.16), low, high }
}

export function wallFooting(a: Vec2, b: Vec2, level: number, base: number) {
  return wallProfile(a, b, level, base).base
}
