import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { eaves, paradeRoof, type Point } from './millParadeRoof'

// South side, from Arjuna to the passage before No 30. The projecting bays
// stop at No 26. See M. Skipper's July 2021 street survey, plates 82–84.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=83
// December 2023 eastward view from Willis Road shows slate cheeks, sash bars,
// dark-painted oriels at 16 and 18, chimney pots and finials on the dormers.
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
const slate = 'slate:#77787e',
  iron = 'metal:#403d3c',
  cream = '#f1ead8',
  sill = 'stone:#d7cbb4'

function stack(k: Kit, [x, y, z]: Point, yaw: number) {
  k.at(x, y, z, yaw, () => {
    k.box(0, -0.09, 0, 1.12, 1.94, 0.67, 'stock:#b59a76')
    for (const h of [0.59, 0.86]) k.box(0, h, 0, 1.23, 0.11, 0.78, 'brick:#a67459')
    for (const i of [-1, 0, 1]) {
      k.cyl(i * 0.345, 1.14, 0, 0.114, 0.143, 0.49, '#b66b4b', 9)
      k.cyl(i * 0.345, 1.36, 0, 0.133, 0.133, 0.077, '#995c40', 9)
    }
  })
}

// Two frontal sashes, two narrow canted returns and a stepped stone apron.
function bay(k: Kit, width: number, frame: string) {
  const half = width / 2,
    glass = 'glass:#a8b6bb'
  k.box(0, 4.91, 0.305, width, 2.14, 0.62, frame)
  for (const s of [-1, 1]) {
    k.box((s * width) / 4, 4.925, 0.636, half - 0.124, 1.826, 0.056, glass)
    k.at(s * (half + 0.234), 0, 0.307, s * 0.92, () => {
      k.box(0, 4.91, -0.04, 0.79, 2.135, 0.108, frame)
      k.box(0, 4.925, 0.03, 0.626, 1.826, 0.056, glass)
      k.box(0, 4.97, 0.067, 0.743, 0.074, 0.06, frame)
      for (const y of [3.907, 5.901]) k.box(0, y, 0.032, 0.85, 0.13, 0.209, sill)
    })
    k.box(s * (half - 0.016), 4.934, 0.654, 0.094, 1.97, 0.124, frame)
    k.box(s * (half - 0.115), 3.672, 0.312, 0.169, 0.317, 0.484, sill)
  }
  k.box(0, 4.97, 0.68, width, 0.074, 0.063, frame)
  k.box(0, 4.92, 0.66, 0.082, 1.948, 0.093, frame)
  k.box(0, 3.748, 0.263, width - 0.16, 0.208, 0.538, 'plaster:#d5c8b1')
  for (const y of [3.907, 5.901]) k.box(0, y, 0.342, width + 0.13, 0.133, 0.77, sill)
  k.box(0, 6.014, 0.312, width + 0.275, 0.092, 0.91, 'metal:#726d67')
}

function dormer(k: Kit, panes: number, frame: string) {
  const width = panes * 0.564 + 0.18
  k.box(0, 7.171, -1.721, width, 1.514, 2.79, 'slate:#666971')
  k.box(0, 7.209, -0.285, width - 0.136, 1.29, 0.106, frame)
  for (let i = 0; i < panes; i++)
    k.box((i - (panes - 1) / 2) * 0.554, 7.199, -0.214, 0.471, 1.098, 0.049, 'glass:#92a5b0')
  k.box(0, 6.573, -0.272, width + 0.16, 0.093, 0.376, sill)
  k.box(0, 7.175, -0.176, width - 0.182, 0.059, 0.064, frame)
  k.cyl(0, 8.827, -0.079, 0.024, 0.044, 0.278, iron, 7)
  k.ball(0, 8.977, -0.079, 0.059, 0.068, 0.059, iron)
  const half = width / 2,
    pitch = Math.atan2(0.846, half)
  k.tri([-half, 7.9, -0.317], [half, 7.9, -0.317], [0, 8.746, -0.317], frame)
  for (const s of [-1, 1]) {
    const length = Math.hypot(half, 0.846) + 0.25
    k.box((s * half) / 2, 8.323, -1.972, length, 0.103, 3.78, slate, 0, 0, -s * pitch)
    k.box((s * half) / 2, 8.31, -0.082, length, 0.144, 0.114, frame, 0, 0, -s * pitch)
  }
  k.box(0, 8.227, -0.233, 0.068, 0.716, 0.078, frame)
  for (const s of [-1, 1]) k.rod(0, 7.971, -0.235, s * half * 0.494, 8.298, -0.235, 0.037, frame)
  k.rod(0, 8.765, -3.87, 0, 8.765, 0, 0.056, iron)
}

type House = {
  front: Vec2
  wall: string
  offset: number
  bayWidth: number
  frame?: string
  stack?: boolean
  passage?: boolean
}
export function guestShop(
  house: House,
  shop: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'eaves' | 'roofRise' | 'roof' | 'extra' | 'facade'> {
  const { front, wall, offset, bayWidth, frame = cream, passage } = house
  return {
    wall,
    eaves,
    roofRise: 0,
    roof: slate,
    extra: paradeRoof(front, wall, slate, house.stack ? stack : undefined),
    facade(k, { a, b, w }) {
      if (!near(a, ...front)) {
        // Only the end of each return faces the service yards. The long
        // blank flanks include shared walls and the passage to No 30.
        if (b[0] > a[0] && b[1] > a[1] && w > 2.7) {
          for (const s of [-1, 1]) k.box(s * w * 0.236, 4.637, 0.038, 1.079, 1.523, 0.083, 'sash:#d9d2bf')
          k.box(0, 1.084, 0.032, 1.046, 2.269, 0.089, iron)
          k.box(0, 1.564, 0.1, 0.862, 0.887, 0.051, 'glass:#8a9695')
        }
        return true
      }
      k.box(0, 6.232, 0.048, w, 0.144, 0.164, sill)
      k.box(0, 6.377, 0.085, w, 0.131, 0.232, iron)
      const drain = 0.136 - w / 2
      k.cyl(drain, 4.882, 0.137, 0.052, 0.052, 2.916, iron, 8)
      for (const y of [3.72, 5.915]) k.cyl(drain, y, 0.137, 0.07, 0.07, 0.083, iron, 8)
      if (passage) {
        for (const s of [-1, 1]) {
          const x = s * offset
          k.at(x, 0, 0, 0, () => dormer(k, 3, frame))
          for (const i of [-1, 0, 1])
            k.box(x + (i * bayWidth) / 3, 4.891, 0.053, bayWidth / 3 - 0.035, 1.929, 0.117, 'sash:#e1ddcf')
          for (const y of [3.876, 5.931]) k.box(x, y, 0.067, bayWidth + 0.304, 0.131, 0.233, sill)
        }
      } else
        k.at(offset, 0, 0, 0, () => {
          bay(k, bayWidth, frame)
          dormer(k, 2, frame)
        })
      shop(k, w)
      return true
    },
  }
}

// The doors to the flats occupy their own strip of the frontage. Work in
// the local coordinates of the remaining retail opening for the glazing.
export function shopfront(k: Kit, w: number, paint: string, side: -1 | 0 | 1, draw: (span: number) => void) {
  const strip = side ? 1.04 : 0
  if (side) {
    const x = (side * (w - strip)) / 2
    k.box(x, 1.703, 0.051, strip - 0.017, 3.473, 0.114, '#413e37')
    k.box(x, 1.117, 0.13, 0.84, 2.289, 0.082, paint)
    k.box(x, 2.569, 0.135, 0.841, 0.473, 0.045, 'glass:#899596')
    for (const s of [-1, 1]) {
      k.box(x + s * 0.451, 1.411, 0.154, 0.081, 2.872, 0.119, cream)
      for (const y of [0.585, 1.689])
        k.box(x + s * 0.19, y, 0.185, 0.293, 0.838, 0.043, side === 1 && y > 1 ? 'glass:#929f99' : '#47423c')
    }
    k.box(x, 1.087, 0.219, 0.31, 0.087, 0.04, 'metal:#b49b67')
    for (const y of [2.286, 2.863]) k.box(x, y, 0.175, 0.977, 0.099, 0.122, cream)
  }
  k.at((-side * strip) / 2, 0, 0, 0, () => {
    const span = w - strip
    k.box(0, 1.705, 0.019, span - 0.015, 3.512, 0.064, paint)
    k.box(0, 3.116, 0.132, span - 0.073, 0.654, 0.237, paint)
    for (const y of [2.778, 3.427]) k.box(0, y, 0.164, span - 0.038, 0.098, 0.364, paint)
    k.box(0, 3.514, 0.124, span - 0.016, 0.078, 0.43, iron)
    for (const s of [-1, 1]) {
      const x = s * (span / 2 - 0.115)
      k.box(x, 1.62, 0.14, 0.186, 3.308, 0.19, paint)
      k.box(x, 0.308, 0.146, 0.215, 0.699, 0.267, paint)
      k.box(x, 3.137, 0.241, 0.207, 0.711, 0.273, paint)
      for (const y of [2.746, 3.466]) k.box(x, y, 0.179, 0.229, 0.112, 0.497, paint)
    }
    draw(span)
  })
}

export function shopDoor(k: Kit, x: number, width: number, paint: string, pane = 'glass:#879594') {
  k.box(x, 1.373, 0.072, width, 2.807, 0.038, '#242321')
  k.box(x, 1.135, 0.106, width - 0.102, 2.315, 0.052, paint)
  k.box(x, 1.365, 0.141, width - 0.271, 1.629, 0.037, pane)
  k.box(x, 2.528, 0.126, width - 0.138, 0.364, 0.084, 'glass:#899b99')
  k.box(x, 0.272, 0.154, width - 0.279, 0.363, 0.063, paint)
  k.cyl(x + width / 2 - 0.129, 1.18, 0.201, 0.024, 0.024, 0.462, 'metal:#c1ab7d', 7)
  k.box(x, 0.014, 0.121, width, 0.066, 0.261, sill)
}

export function display(k: Kit, x: number, w: number, paint: string, glass: string, base = 0.446) {
  k.box(x, (2.727 + base) / 2, 0.088, w, 2.727 - base, 0.06, glass)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.031), 1.51, 0.168, 0.069, 2.45, 0.123, paint)
  k.box(x, base / 2 - 0.028, 0.098, w, base + 0.062, 0.127, paint)
  k.box(x, base, 0.165, w, 0.079, 0.198, paint)
}
