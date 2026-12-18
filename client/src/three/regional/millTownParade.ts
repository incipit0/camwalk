import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { eaves, paradeRoof } from './millParadeRoof'
import { field, lead, paint, panel, quad, sash, slate, stack } from './millTownEnd'

export const yellowStock = 'stock:#fff1c5'
export const iron = '#28272a'
const walnut = '#594940'

function chimney(k: Kit, [x, y, z]: [number, number, number], yaw: number, wall: string) {
  k.at(x, y, z, yaw, () => stack(k, wall, 3))
}

// Preserve the mortar line where the three party walls join the long run
// of slate. Only the west end has an exposed gable on the service alley.
export function parade(
  front: Vec2,
  wall: string,
  facade: (k: Kit, w: number) => void,
  pots = false
): Pick<BuildingDetail, 'wall' | 'roof' | 'roofRise' | 'eaves' | 'facade' | 'extra'> {
  return {
    wall,
    roof: slate,
    roofRise: 0,
    eaves,
    extra: paradeRoof(front, wall, slate, pots ? chimney : undefined),
    facade(k, { a, b, w }) {
      if (near(a, ...front)) {
        const pipe = 0.085 - w / 2
        k.box(0, 6.271, 0.03, w, 0.106, 0.119, 'stock:#c5af8d')
        k.box(0, 6.39, 0.064, w + 0.037, 0.13, 0.245, lead)
        panel(k, 0, 6.425, 0.192, w, 0.028, '#655e58')
        k.cyl(pipe, 4.87, 0.093, 0.047, 0.047, 2.989, lead, 7)
        for (const y of [3.662, 5.817, 6.28]) panel(k, pipe, y, 0.145, 0.135, 0.052, '#5e5a57')
        facade(k, w)
      } else if (near(a, 1056.7, 261.4)) {
        const l = -w / 2
        // The shared roof uses map X as U. On this diagonal gable, align
        // the stock courses in wall metres and take the verge out to it.
        k.tri([l, 6.398, 0.008], [l + 8.2, 6.398, 0.008], [l + 4.1, 8.83, 0.008], wall)
        for (const side of [-1, 1]) {
          k.box(
            l + 4.1 + 2.05 * side,
            7.605,
            0.029,
            4.816,
            0.106,
            0.125,
            lead,
            0,
            0,
            -side * Math.atan2(2.43, 4.1)
          )
        }
        panel(k, 0, 0.184, 0.014, w, 0.39, 'stock:#c2af8b')
        k.cyl(w / 2 - 0.236, 3.175, 0.076, 0.049, 0.049, 6.369, lead, 7)
        for (const y of [0.49, 2.47, 4.59, 6.17]) panel(k, w / 2 - 0.236, y, 0.133, 0.151, 0.064, lead)
      } else if (b[0] > a[0] && b[1] > a[1] && w > 3) {
        // The two rear service lights and the existing central opening
        // face out, leaving all four sides of the party-wall joins blind.
        k.box(0, 6.334, 0.065, w, 0.134, 0.193, lead)
        for (const side of [-1, 1]) {
          const x = side * w * 0.22
          panel(k, x, 4.62, 0.01, 1.134, 1.491, walnut)
          sash(k, x, 4.62, 0.048, 1.043, 1.421, 1 + side)
          k.box(x, 3.89, 0.062, 1.245, 0.104, 0.186, '#a99980')
        }
        k.box(0, 1.029, 0.024, 1.035, 2.18, 0.094, '#554d47')
        field(k, 0, 1.519, 0.073, 0.823, 0.882, 0.052, 0.021, walnut, 'glass:#5a6266')
        panel(k, 0.403, 1.003, 0.086, 0.117, 0.031, paint)
      } else if (w > 10) {
        k.box(0, 6.377, 0.027, w - 0.1, 0.084, 0.123, 'stock:#ae9075')
      }
      return true
    },
  }
}

// Each dark, shallow projection is held by three corbels under a stepped
// sill, with two independent sash boxes. Edkins, Christmas 2020.
// https://www.geograph.org.uk/photo/6713959
export function pairedSashes(k: Kit, x: number, variation: number) {
  k.box(x, 4.855, 0.109, 2.586, 2.04, 0.236, walnut)
  for (const side of [-1, 1]) {
    const u = x + side * 0.604
    panel(k, u, 4.853, 0.236, 1.173, 1.956, '#302d2a')
    sash(k, u, 4.853, 0.279, 1.104, 1.89, variation + side)
    panel(k, u, 4.893, 0.286, 1.101, 0.031, '#e6decc')
  }
  for (const y of [3.801, 5.914]) {
    k.box(x, y, 0.132, 2.743, 0.112, 0.336, walnut)
    panel(k, x, y + 0.015, 0.304, 2.744, 0.028, '#897461')
  }
  k.box(x, 6.004, 0.156, 2.834, 0.072, 0.392, lead)
  for (const i of [-1, 0, 1]) {
    const u = x + i * 1.184
    k.box(u, 3.653, 0.114, 0.101, 0.252, 0.226, walnut, -0.352)
  }
}

// A shallow, glazed shop door on the original axis, within the display
// lining. Backing is one continuous room behind both door and display.
export function shopDoor(k: Kit, x: number, w: number, tint: string, base: number, glazed = true) {
  const half = w / 2
  const z = 0.153
  const stile = 0.098
  for (const s of [-1, 1]) {
    const edge = x + s * half
    quad(k, [edge, 0, 0.102], [edge, 0, 0.246], [edge, 2.75, 0.246], [edge, 2.75, 0.102], tint)
    panel(k, edge - (s * stile) / 2, 1.384, z, stile, 2.768, tint)
    panel(k, edge - s * 0.078, 1.121, z + 0.004, 0.013, 2.132, '#8a8174')
  }
  panel(k, x, base / 2, 0.149, w, base, tint)
  field(k, x, base / 2, 0.154, w - 0.224, base - 0.21, 0.043, 0.026, '#685f52', tint)
  panel(k, x, 2.214, z + 0.006, w, 0.125, tint)
  panel(k, x, 2.718, z + 0.006, w, 0.065, tint)
  k.box(x, 0.047, 0.134, w - 0.066, 0.08, 0.208, '#998d7d')
  k.box(x, glazed ? 1.379 : 2.478, 0.12, w - 0.146, glazed ? 2.615 : 0.45, 0.012, 'plateGlass:#a2b8bb')
  if (base > 0.49) {
    panel(k, x, base - 0.083, 0.189, 0.34, 0.082, '#b0a390')
    panel(k, x, base - 0.078, 0.193, 0.301, 0.054, '#2e2825')
  }
  const u = x - w * 0.39
  k.box(u, 1.184, 0.199, 0.032, 0.278, 0.035, walnut)
  for (const y of [1.05, 1.31]) k.box(u, y, 0.177, 0.042, 0.031, 0.073, walnut)
}

// Front and return of a stepped shelf, with a dark lip shadow below.
export function shelf(k: Kit, x: number, y: number, z: number, w: number, tint: string) {
  panel(k, x, y, z, w, 0.046, tint)
  panel(k, x, y - 0.026, z + 0.002, w, 0.012, '#291f1c')
  const a = x - w / 2,
    b = x + w / 2
  quad(k, [a, y + 0.023, z], [b, y + 0.023, z], [b, y + 0.023, 0.056], [a, y + 0.023, 0.056], tint)
}

export function pendant(k: Kit, x: number, y: number) {
  panel(k, x, (2.771 + y) / 2, 0.082, 0.014, 2.771 - y, lead)
  quad(
    k,
    [x - 0.132, y - 0.119, 0.083],
    [x + 0.132, y - 0.119, 0.083],
    [x + 0.056, y, 0.083],
    [x - 0.056, y, 0.083],
    '#dfd2bc'
  )
  panel(k, x, y - 0.126, 0.086, 0.248, 0.027, '!#f6d6a3')
  panel(k, x, y - 0.147, 0.089, 0.106, 0.034, '!#f9ebbc')
}
