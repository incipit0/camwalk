import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Shared setting out for the Ray Dolby Centre (Cavendish Laboratory). Plan positions
// follow the mapped outline. Heights come from the 2018 officer report (17/1799/FUL)
// and the as built sections in the Architects' Journal, September 2025.

export const dolbyId = 'r17935287'
export const dolbySite = region.buildings.find((b) => b.id === dolbyId)!

/** Plan position in metres. U runs north from the piazza doors, V runs west from the avenue front. */
export type UV = [u: number, v: number]
const origin: Vec2 = [-1821.5, -800.1],
  north: Vec2 = [0.25375, -0.96727],
  west: Vec2 = [-0.96727, -0.25375]
export const toMap = ([u, v]: UV): Vec2 => [
  origin[0] + u * north[0] + v * west[0],
  origin[1] + u * north[1] + v * west[1],
]

/** Work on the building grid. Local X is U and local Z is minus V, so +Z faces the avenue. */
export const grid = (k: Kit, paint: () => void) =>
  k.at(origin[0], 0, origin[1], Math.atan2(-north[1], north[0]), paint)

/** Metres above the ground floor, which is y = 0 in the block and 13.35 m above the Cam datum. */
export const levels = { first: 3.65, second: 7.5, third: 12.3, roof: 16, parapet: 17.6 }
export const linkTop = { south: 16.6, north: 13.8 }
export const northTop = 12.6 // Parapet of the north wing.
export const screenTop = 19.5 // Set back screen on the public wing.

/** Avenue bays: 21 of them from the first fin line, with half bays up to `third` north of `split`. */
export const fins = { first: 4.4, pitch: 3.581, bays: 21, width: 0.55, split: 41.5 }
/** Tops of the white bands on the avenue front. Each is 0.8 m high. */
export const bands = [3.6, 12.1, 17.6]

/** Tints. Vary them only slightly, so that the four wings still read as one building. */
export const tint = {
  concrete: 'matte:#e4e3de',
  soffit: 'matte:#d6d5d0',
  joint: 'matte:#bfbeb8',
  dark: 'metal:#2f3336',
  steel: 'metal:#b4b9ba',
  ribbon: 'glass:#3d4d59',
  clear: 'glass:#64808a',
  frosted: 'glass:#b7cdca',
  seeThrough: 'plateGlass:#a9c1c6',
  louvre: 'matte:#aaa49b',
  bronze: 'metal:#7b4a2b',
  timber: 'matte:#bd9266',
  tower: 'perforated:#26282a',
  paving: 'flags:#d9d5cb',
  roof: 'matte:#80827d',
}

type Face = { a: UV; b: UV; top: number }
/**
 * Outer walls, left to right as seen from outdoors. The painter of a face supplies all
 * of it, from the footing to `top`: wall, glass, fins, reveals, shelves and soffits.
 *
 * rayDolbyShell: roofs, parapet backs and copings behind the wall line, roof screens,
 * towers, the three upper courts, everything west of v 77.5 (80.1 on the north wing),
 * and walls that rise above a lower roof. It leaves the faces below open.
 */
export const faces = {
  // rayDolbyPublicWing, with the interior seen through its glass
  publicSouth: { a: [0, 21.71], b: [0, 0], top: 17.6 },
  publicEast: { a: [0, 0], b: [79.61, 0], top: 17.6 },
  publicNorth: { a: [79.61, 0], b: [79.5, 21.68], top: 17.6 },
  linkSouth: { a: [-17.69, 21.71], b: [0, 21.71], top: 16.6 },
  // rayDolbySouthWing. The mapped line is the wall. Shelves may reach 2.4 m past it.
  southFront: { a: [-45.01, 87.23], b: [-44.85, 21.21], top: 17.6 },
  southEast: { a: [-44.85, 21.21], b: [-17.69, 21.31], top: 17.6 },
  // rayDolbyNorthWing
  linkNorth: { a: [79.5, 21.68], b: [96.87, 21.69], top: 13.8 },
  northReturn: { a: [96.87, 21.69], b: [96.84, 19.82], top: 12.6 },
  northEast: { a: [96.84, 19.82], b: [127.13, 19.81], top: 12.6 },
  northFront: { a: [127.13, 19.81], b: [127.05, 80.13], top: 12.6 }, // The shell continues it to v 108.
} satisfies Record<string, Face>

/**
 * Courts by their south, east, north and west lines. rayDolbyCourts supplies all four
 * walls of each from `floor` to `tops`, the floor itself and the planting. Its floors
 * stand clear of the 2019 terrain, which dips below them.
 */
export const courts = [
  // South court between wings 1 and 2.
  { u: [-18.2, 2.75], v: [31.8, 68.5], floor: 0, tops: { south: 17.6, east: 16.6, north: 17.6, west: 16.6 } },
  // Raised court between wings 2 and 3.
  {
    u: [30.36, 50.29],
    v: [32.3, 68.15],
    floor: 7.5,
    tops: { south: 17.6, east: 17.6, north: 17.6, west: 16.6 },
  },
  // North court. The west side is a two storey range with a roof terrace.
  { u: [79.38, 97.28], v: [31.23, 51.2], floor: 0, tops: { south: 17.6, east: 13.8, north: 12.6, west: 8.4 } },
]

/** Visit a face with +X along it and +Z outdoors, centred on its middle. */
export function onFace(k: Kit, { a, b }: { a: UV; b: UV }, paint: (width: number, base: number) => void) {
  const p = toMap(a),
    q = toMap(b)
  const base = k.scope === 'building' ? -0.12 : wallProfile(p, q, foundationLevel(dolbySite), -0.12).base
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => paint(length(p, q), base))
}
/** Offset along an avenue or link face for a given U, measured from the middle of the face. */
export const alongU = ({ a, b }: Face, u: number) => u - (a[0] + b[0]) / 2

/** Raised piazza south of the public wing. `level` is metres above the Cam datum. */
export const piazza = {
  level: 17,
  deck: [
    [-47.65, 4.9],
    [0, 4.9],
    [0, 18.5],
    [-47.65, 18.5],
  ] as UV[],
  stair: [
    [-56, 5.3],
    [-47.65, 5.3],
    [-47.65, 18.5],
    [-56, 18.5],
  ] as UV[],
}
