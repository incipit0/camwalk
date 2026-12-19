import { useEffect, useMemo } from 'react'
import type { Vec2 } from '../geo'
import { length, yawOf } from './streetPlan'
import { Panels } from './MarketPhoto'
import { photo } from './materials'
import { Model } from './Model'
import type { Kit } from './kit'
import { millGate, millLanding, millSlots } from '@camwalk/shared'

// Mapped edges of 14 Mill Lane, clockwise from the eastern end of the
// long elevation. The change of plane is the corner with Granta Place.
type Wall = [Vec2, Vec2]
const corner: Vec2 = [-98.64, 277.88]
const north: Wall = [[-72.54, 270.6], corner]
const west: Wall = [corner, [-95.23, 288.52]]
const ink = 'metal:#292a28'
const chalk = '#e7e0d7'
const blue = 'metal:#425d74'
function walls() {
  const street = new Panels(960, 720)
  const pond = new Panels(960, 720)
  // Keep passers-by and the pavement out of the rectified ground floors.
  street.patch(north, 0, 0.155, 0, 6.6, [1, 313, 83, 304, 79, 514, 1, 512])
  street.patch(north, 0.155, 0.31, 0, 6.6, [1, 313, 83, 304, 79, 514, 1, 512])
  street.patch(north, 0.31, 1, 0.45, 6.6, [91, 305, 747, 164, 770, 544, 82, 499])
  street.patch(north, 0.31, 0.454, 0.43, 2.78, [283, 417, 391, 417, 390, 504, 280, 502], 0.075)
  // Separate shop windows on Granta Place and the painted sign above.
  pond.patch(west, 0, 1, 2.86, 6.6, [400, 244, 915, 233, 917, 384, 402, 390])
  street.patch(west, 0, 0.404, 0.405, 2.879, [171, 417, 314, 414, 312, 513, 170, 507])
  street.patch(west, 0.404, 1, 0.405, 2.879, [478, 394, 726, 391, 733, 540, 478, 525])
  // Landing nameplate facing the lower river in Tilman2007's May 2026 image.
  const name = new Panels(960, 640)
  name.patch(
    [
      [-108.48, 274.54],
      [-108.48, 279.24],
    ],
    0,
    1,
    2.401,
    2.89,
    [558, 457, 798, 450, 798, 472, 557, 481],
    0.012
  )
  name.patch(
    [
      [-105.56, 279.24],
      [-105.56, 274.54],
    ],
    0,
    1,
    2.401,
    2.89,
    [558, 457, 798, 450, 798, 472, 557, 481],
    0.015
  )
  // Apply the reflections at the top of the booking window, above the queue.
  name.patch(
    [
      [-105.837, 278.97],
      [-105.837, 274.81],
    ],
    0,
    1,
    0.976,
    2.365,
    [578, 485, 766, 480, 766, 495, 578, 498],
    0.03
  )
  return { north: street.geometry(), west: pond.geometry(), station: name.geometry() }
}

function flowerBox(k: Kit, left: number, right: number) {
  // Keep the pendulous flower heads small so the source foliage remains
  // visible through the projecting clusters.
  const n = Math.ceil((right - left) / 0.091)
  const colours = ['#ab1743', '#b84279', '#c82248', '#fdebe1', '#743b68', '#b30839']
  for (let i = 0; i < n; i++) {
    const u = left + ((i + 0.5) * (right - left)) / n
    const y = 3.294 + 0.122 * Math.sin(4 * i) + 0.102 * Math.cos(u * 3.8)
    const z = 0.146 + 0.042 * Math.sin(u * 9)
    k.ball(u, y, z, 0.093, 0.051, 0.083, ['#354625', '#344120', '#29491d'][i % 3])
    for (let j = 0; j < 3; j++)
      k.ball(
        u + Math.sin(j + i) * 0.042,
        y + 0.033 * Math.cos(j * 7.6 + i),
        z + 0.053,
        0.027,
        0.03,
        0.026,
        colours[(i + j * 3) % 6]
      )
  }
}
function house(k: Kit) {
  for (const wall of [north, west]) {
    const [a, b] = wall,
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w / 2, 0.212, 0.036, w, 0.462, 0.129, 'brick:#6f6055')
      k.box(w / 2, 6.557, 0.064, w, 0.133, 0.304, ink)
      k.rod(0, 6.544, 0.247, w, 6.544, 0.247, 0.081, ink)
      for (const x of wall === north ? [0.315 * w, w - 0.193] : [0.144, w - 0.201]) {
        k.cyl(x, 3.278, 0.139, 0.052, 0.055, 6.55, ink, 10)
        for (let i = 0; i < 4; i++) k.cyl(x, 0.66 + i * 1.77, 0.139, 0.075, 0.074, 0.101, ink, 10)
      }
      if (wall === north) {
        flowerBox(k, 0.328 * w, 0.826 * w)
        flowerBox(k, 0.888 * w, 0.994 * w)
        k.at(w - 1.093, 4.969, 0.441, Math.PI / 2, () => {
          k.rod(-0.82, 0.799, 0, 0.581, 0.799, 0, 0.023, ink)
          k.rod(-0.8, 1.048, 0, 0.24, 0.799, 0, 0.021, ink)
          k.box(0, 0, 0, 0.839, 1.436, 0.06, ink)
          for (const s of [-1, 1])
            k.sign(0, 0, s * 0.041, 0.783, 1.284, 'THE MILL', '#212b2b', '#f7f1e6', s === 1 ? 0 : Math.PI)
        })
      } else {
        flowerBox(k, 0.033 * w, 0.454 * w)
        flowerBox(k, 0.676 * w, 0.97 * w)
        for (const x of [0.565, 0.821]) k.box(x * w, 4.552, 0.078, x < 0.7 ? 1.02 : 0.653, 0.079, 0.243, ink)
      }
      // Projecting dormers on the red tile roof.
      for (const u of wall === north ? [0.405, 0.618, 0.796] : [0.226]) {
        const x = w * u
        k.box(x, 7.398, -1.29, 1.32, 1.558, 1.673, 'brick:#a96148')
        k.box(x, 7.396, -0.441, 1.141, 1.282, 0.168, chalk)
        k.box(x, 7.39, -0.345, 0.996, 1.11, 0.069, 'sash:#eee5d7')
        k.box(x, 7.39, -0.294, 0.062, 1.121, 0.056, chalk)
        k.box(x, 7.996, -1.36, 1.012, 0.647, 1.881, 'brick:#d5b79b')
        for (const s of [-1, 1])
          k.box(x + s * 0.405, 8.206, -1.318, 1.035, 0.114, 2.13, 'slate:#7e4436', 0, 0, -s * 0.593)
      }
      for (const u of wall === north ? [0.373, 0.768] : [0.443]) {
        k.box(w * u, 8.455, -2.443, 1.154, 3.608, 0.816, 'brick:#9d806b')
        k.box(w * u, 10.183, -2.443, 1.24, 0.192, 0.914, 'brick:#70554a')
        for (const s of [-1, 0, 1]) k.cyl(w * u + s * 0.328, 10.552, -2.443, 0.118, 0.149, 0.702, '#a57952', 10)
      }
    })
  }
}

function rail(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b),
    n = Math.ceil(w / 1.517)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i <= n; i++) k.cyl((i * w) / n, 0.722, 0, 0.028, 0.031, 1.09, blue, 8)
    for (const h of [0.338, 0.757, 1.265]) k.rod(0, h, 0, w, h, 0, h > 1 ? 0.031 : 0.018, blue)
  })
}
function hireGate(k: Kit) {
  const { u, halfWidth, ramp, height, edge } = millGate
  const left = u - halfWidth,
    right = u + halfWidth
  const teal = '#185052',
    gold = '#efbd61'
  rail(k, [0, 0], [left, 0])
  rail(k, [right, 0], [millLanding.length, 0])
  k.box(left - 0.93, 1.01, 0.04, 1.34, 0.394, 0.04, teal)
  k.sign(left - 0.93, 1.01, 0.065, 1.31, 0.365, 'SELF HIRE', teal, '#ffe1a1', 0, { border: true })

  // End the ramp rails at the pontoon so walkers can reach every berth.
  const angle = Math.atan2(height, ramp)
  const board = Math.hypot(height, ramp) / 5
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5
    k.box(u, (1 - t) * height - 0.027, t * ramp, halfWidth * 2, 0.06, board - 0.006, '#a38a6b', angle)
  }
  for (const side of [left, right]) {
    k.cyl(side, 0.73, edge + 0.13, 0.045, 0.049, 1.09, teal, 10)
    k.cyl(side, 1.26, edge + 0.13, 0.051, 0.051, 0.075, gold, 10)
    k.rod(side, 1.265, 0, side, 1.035, ramp, 0.029, blue)
    k.rod(side, 1.035, ramp, side, 0, ramp, 0.029, blue)
  }
  for (const slot of millSlots) {
    k.box(slot, height - 0.018, edge + 0.055, 1.34, 0.045, 0.11, gold)
    if (slot < right) continue
    k.cyl(slot + 0.95, 0.455, edge + 0.05, 0.067, 0.069, 1.169, blue, 9)
    k.cyl(slot + 0.95, 1.02, edge + 0.05, 0.072, 0.072, 0.06, chalk, 9)
  }
}
function wharf(k: Kit) {
  // The kiosk and floating landing sit west of the mapped edge of the
  // pond. Leave Mill Lane and the cycle bridge unobstructed.
  k.at(-107.02, 0, 276.89, 0, () => {
    const paint = '#edece4',
      roof = 'metal:#303b47'
    k.box(0, 0.088, 0, 3.89, 0.236, 6.137, blue)
    for (let i = 0; i < 39; i++) k.box(0, 0.209, (i - 19) * 0.155, 3.917, 0.034, 0.15, '#927e69')
    k.box(0, 2.623, 0, 2.92, 0.516, 4.7, roof)
    k.box(0, 2.901, 0, 3.048, 0.132, 4.849, ink)
    for (const side of [-1, 1]) {
      k.box(0, 1.311, side * 2.189, 2.614, 2.188, 0.144, paint)
      k.box(0, 1.63, side * 2.281, 1.993, 1.211, 0.043, 'glass:#78909a')
      k.box(0, 1.621, side * 2.304, 0.047, 1.254, 0.046, ink)
      for (const s of [-1, 1]) k.box(s * 1.233, 1.322, side * 2.107, 0.186, 2.208, 0.222, paint)
      k.box(side * 1.24, 0.573, 0, 0.142, 0.697, 4.325, paint)
      k.box(side * 1.259, 0.948, 0, 0.357, 0.089, 4.352, roof)
      k.box(side * 1.181, 1.65, 0, 0.055, 1.374, 4.188, 'glass:#9cb7be')
      for (const j of [-1, 0, 1]) k.box(side * 1.27, 1.65, j * 0.996, 0.083, 1.434, 0.056, ink)
      for (let i = 0; i < 3; i++) k.box(side * 1.342, 0.368 + 0.145 * i, 0, 0.02, 0.019, 4.233, '#acbabf')
    }

    k.sign(0.596, 1.386, -2.318, 0.666, 0.853, 'PUNTING', '#224773', '#f0d383', Math.PI)
    k.sign(1.341, 1.748, 0.498, 0.813, 0.221, 'PUNT TOURS', '#204975', '#eddaaf', Math.PI / 2)
    k.sign(1.341, 1.518, 0.498, 0.813, 0.192, 'COLLEGE BACKS', '#204975', '#eddaaf', Math.PI / 2)
    k.sign(1.341, 1.312, 0.498, 0.813, 0.196, 'PRIVATE HIRE', '#204975', '#eddaaf', Math.PI / 2)
  })
  // The north bank runs behind the Laundress Lane buildings.
  const { x, z, yaw, length: len } = millLanding
  k.at(x, 0, z, yaw, () => {
    k.box(len / 2, 0.082, millGate.edge / 2, len, 0.239, -millGate.edge, blue)
    for (let i = 0; i < 9; i++) k.box(len / 2, 0.209, -0.089 - i * 0.178, len, 0.043, 0.168, '#8f816a')
    hireGate(k)
  })
  rail(k, [-105.364, 274.099], [-108.79, 271.888])
  rail(k, [-105.31, 279.911], [-111.13, 283.098])
  rail(k, [-111.19, 283.103], [-120.06, 288.166])
}
function architecture(k: Kit) {
  house(k)
  wharf(k)
}
export function MillLane() {
  const geo = useMemo(walls, [])
  useEffect(
    () => () => {
      for (const geometry of Object.values(geo)) geometry.dispose()
    },
    [geo]
  )
  return (
    <>
      <Model paint={architecture} />
      {(['north', 'west', 'station'] as const).map((key) => (
        <mesh key={key} receiveShadow geometry={geo[key]}>
          <meshStandardMaterial
            map={photo('/mill-lane/' + key + '.jpg')}
            roughness={0.9}
            color={key === 'west' ? '#fffaf4' : '#deddda'}
          />
        </mesh>
      ))}
    </>
  )
}
