import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { walkHeight } from '../walkHeight'

const iron = 'metal:#282c2d'
const steel = 'metal:#93948d'
const casing = '#191d1d'
const face = Math.PI / 2

// The Downing Street appraisal, p. 4, looks east at n104521. Estimate the
// two primary posts 1.5 m upstream of n9558284276 on w1567465499. The
// button boxes face the crossing, clear of the contraflow cycle lane.
// https://www.greatercambridgeplanning.org/media/idupd2qv/downing-street.pdf#page=4
function downing(k: Kit) {
  head(k, true)
  k.box(0, 1.117, -0.098, 0.166, 0.342, 0.134, '#d8a333')
  k.box(0, 1.117, -0.167, 0.13, 0.306, 0.016, casing)
  k.box(0, 1.198, -0.178, 0.091, 0.048, 0.011, '#70362c')
  k.cyl(0, 1.061, -0.18, 0.041, 0.041, 0.018, steel, 12, face)
  // Tactile cone beneath the yellow case.
  k.cyl(0, 0.933, -0.122, 0.02, 0.01, 0.035, casing, 8)
}

// A single static phase as in the photo. Coloured inserts take daylight
// and shadow like the rest of the housing, with no emissive material.
function head(k: Kit, go: boolean) {
  k.cyl(0, 1.72, 0, 0.057, 0.057, 3.56, iron)
  k.cyl(0, 0.075, 0, 0.083, 0.083, 0.21, iron)
  k.box(0, 2.848, 0.076, 0.444, 1.134, 0.061, '#b4b4a9')
  k.box(0, 2.848, 0.147, 0.391, 1.082, 0.139, casing)
  for (const [i, colour] of [go ? '#512c2b' : '#ee5447', '#54422a', go ? '#65d5a3' : '#21403a'].entries()) {
    const y = 3.186 - i * 0.338
    k.cyl(0, y, 0.224, 0.126, 0.126, 0.047, casing, 12, face)
    k.cyl(0, y, 0.249, 0.103, 0.103, 0.012, colour, 12, face)
    k.box(0, y + 0.125, 0.305, 0.266, 0.019, 0.193, casing, 0.12)
    for (const s of [-1, 1]) k.box(s * 0.126, y + 0.056, 0.299, 0.014, 0.139, 0.172, casing, 0.12)
  }
}

// Looking north past John Lewis, the near-side pedestrian indicator
// faces the waiting area on the east footway south of the junction.
// https://greatercambridgeplanning.org/media/l5ffwrjg/st-andrew-s-street.pdf#page=3
function pedestrian(k: Kit) {
  k.cyl(0, 0.63, 0, 0.058, 0.058, 1.39, iron)
  k.box(0, 1.269, 0.012, 0.228, 0.509, 0.145, casing)
  k.box(0, 1.373, 0.086, 0.182, 0.232, 0.014, '#111618')
  const red = '#ee5447'
  k.cyl(0, 1.445, 0.099, 0.019, 0.019, 0.014, red, 8, face)
  k.box(0, 1.388, 0.1, 0.043, 0.067, 0.012, red)
  for (const s of [-1, 1]) {
    k.box(s * 0.014, 1.326, 0.1, 0.019, 0.061, 0.012, red)
    k.cyl(s * 0.066, 1.076, 0.091, 0.023, 0.023, 0.024, '#ddaa37', 8, face)
  }
}

// On the east kerb of w43407810 the curved arms reach over the road.
function column(k: Kit) {
  k.cyl(0, 3.52, 0, 0.062, 0.062, 7.18, iron)
  k.cyl(0, 0.374, 0, 0.094, 0.094, 0.86, iron)
  k.rod(0, 6.74, -0.29, 0, 7.076, 0.8, 0.034, iron)
  k.rod(0, 7.076, 0.8, 0, 7.153, 1.45, 0.034, iron)
  k.ball(0, 7.146, 1.619, 0.172, 0.079, 0.392, iron)
  k.ball(0, 7.103, 1.66, 0.147, 0.049, 0.313, '#c5c5b9')
}

// The 5 January 2018 view towards St Andrew's House shows two discs on
// the raised lip of the refuge, with a narrow yellow marker behind them.
function noEntry(k: Kit) {
  k.cyl(0, 1.462, 0, 0.048, 0.048, 3.047, iron)
  k.cyl(0, 2.556, 0.064, 0.31, 0.31, 0.041, steel, 20, face)
  k.cyl(0, 2.556, 0.089, 0.296, 0.296, 0.014, '#b32623', 20, face)
  k.box(0, 2.556, 0.099, 0.489, 0.107, 0.012, '#eceade')
  k.box(0, 2.97, 0.063, 0.073, 0.042, 0.242, steel)
  k.cyl(0, 2.951, 0.182, 0.084, 0.084, 0.05, steel)
}

function reflector(k: Kit) {
  const amber = '#eab12b'
  k.box(0, 0.016, 0, 0.287, 0.091, 0.24, iron)
  k.cyl(0, 0.139, 0, 0.049, 0.049, 0.197, iron, 8)
  k.box(0, 0.622, 0, 0.314, 0.619, 0.09, casing)
  k.box(0, 0.317, 0, 0.22, 0.22, 0.082, casing, 0, 0, face / 2)
  k.box(0, 0.616, 0.049, 0.264, 0.579, 0.014, amber)
  k.box(0, 0.329, 0.045, 0.186, 0.186, 0.014, amber, 0, 0, face / 2)
}

type Post = { pos: Vec2; r: number; h: number; yaw: number; paint: (k: Kit) => void }
const andrew = (k: Kit) => head(k, false)
const posts: Post[] = [
  { pos: [397.128, 52.366], r: 0.18, h: 3.5, yaw: -1.099, paint: downing },
  { pos: [400.32, 58.618], r: 0.18, h: 3.5, yaw: -1.099, paint: downing },
  // The St Andrew's Street advanced stop line is n11420033241. Buses
  // and cycles can also come north, facing the second head.
  { pos: [406.306, 37.15], r: 0.087, h: 3.5, yaw: -2.629, paint: andrew },
  { pos: [409.563, 42.991], r: 0.087, h: 3.5, yaw: 0.512, paint: andrew },
  { pos: [389.045, 6.197], r: 0.097, h: 7.23, yaw: -1.058, paint: column },
  { pos: [400.211, 26.221], r: 0.097, h: 7.23, yaw: -1.058, paint: column },
  { pos: [410.959, 45.494], r: 0.097, h: 7.23, yaw: -1.058, paint: column },
  // South arm w147495430. The stagger and opposite unit are estimates.
  { pos: [415.79, 54.068], r: 0.14, h: 1.524, yaw: 0.515, paint: pedestrian },
  { pos: [411.297, 60.054], r: 0.14, h: 1.524, yaw: -2.626, paint: pedestrian },
  // Emmanuel Street w947874751. Keep the w947874750 cycle bypass clear.
  { pos: [380.039, -13.932], r: 0.055, h: 3, yaw: 0.181, paint: noEntry },
  { pos: [382.203, -12.682], r: 0.055, h: 3, yaw: -0.04, paint: noEntry },
  { pos: [383.337, -14.365], r: 0.17, h: 0.932, yaw: -0.04, paint: reflector },
]
export const emmanuelFurniture = posts.map(({ pos, r, h }) => ({ pos, r, h }))

export function emmanuelSignals(k: Kit) {
  for (const {
    pos: [x, z],
    yaw,
    paint,
  } of posts)
    rigid(k, walkHeight(x, z), () => k.at(x, 0, z, yaw, () => paint(k)))
}
