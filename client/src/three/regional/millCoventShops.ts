import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { display, shopDoor, shopfront } from './millGuestShops'
import { sash, stack } from './millNorth'
import type { Point } from './millParadeRoof'
import { attic, oriel } from './millWestShops'

const slate = 'slate:#747478',
  iron = 'metal:#47454a',
  stone = 'stone:#d4c7af'

// Three ranges step down and back at No 36A. Only the main range is
// pitched. The varied back additions remain under the flat roof of the shell.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=82
type Shop = {
  front: Vec2
  wall: string
  eaves: number
  ridge: number
  chimney?: boolean
  end?: 'east' | 'west' | 'both'
  corner?: (k: Kit, w: number) => void
}

export function coventShop(
  { front, wall, eaves, ridge, chimney, end, corner }: Shop,
  draw: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'extra' | 'facade'> {
  // At No 34 the first metre returns to the inset chicken shop. Aim for
  // the rear corner beyond that step rather than extending the short edge.
  function rake([x, z]: Vec2, back: Vec2): [Point, Point, Point] {
    const [u, v] = near([x, z], 1154.8, 324.8) ? [1149.2, 334.9] : back
    const scale = 4.08 / Math.hypot(u - x, v - z)
    const dx = (u - x) * scale,
      dz = (v - z) * scale
    return [
      [x, eaves, z],
      [x + dx, ridge, z + dz],
      [x + 2 * dx, eaves, z + 2 * dz],
    ]
  }
  return {
    wall,
    eaves,
    roof: slate,
    roofRise: 0,
    extra(k, { points }) {
      const i = points.findIndex((p) => near(p, ...front))
      if (i < 0) return
      const next = points[(i + 1) % points.length]
      let [a, b, c] = rake(front, points.at(i - 1)!)
      let [d, e, f] = rake(next, points[(i + 2) % points.length])
      if (corner) {
        // No 42 turns the ridge through ninety degrees along Covent Garden.
        const peak = (p: Point, q: Point): Point => [(p[0] + q[0]) / 2, ridge, (p[2] + q[2]) / 2]
        ;[a, b, c, d, e, f] = [a, peak(a, d), d, c, peak(c, f), f]
      }
      k.tri(a, d, b, slate)
      k.tri(b, d, e, slate)
      k.tri(b, e, c, slate)
      k.tri(c, e, f, slate)
      k.rod(...b, ...e, 0.086, iron)
      if (end === 'east' || end === 'both') k.tri(a, b, c, wall)
      if (end === 'west' || end === 'both') k.tri(d, f, e, wall)
      if (chimney) k.at(...b, yawOf(front, next), () => stack(k, 0, 0, 0, wall, 3))
    },
    facade(k, { a, b, w }) {
      if (near(a, ...front)) {
        if (!corner) {
          k.box(0, eaves - 0.14, 0.029, w, 0.168, 0.117, stone)
          k.box(0, eaves, 0.079, w, 0.137, 0.231, iron)
          const pipe = 0.118 - w / 2
          k.cyl(pipe, (eaves + 3.45) / 2, 0.102, 0.048, 0.048, eaves - 3.45, iron, 8)
          for (const y of [3.75, eaves - 0.304]) k.cyl(pipe, y, 0.102, 0.065, 0.065, 0.079, iron, 8)
        }
        draw(k, w)
      } else if (corner && near(b, ...front)) corner(k, w)
      else if (b[0] > a[0] && b[1] > a[1] && w > 3.4) {
        for (const side of [-1, 1]) sash(k, side * w * 0.247, 4.392, 0.971, 1.298)
        k.box(0, 1.056, 0.025, 1.035, 2.187, 0.087, '#50483e')
        k.box(0, 1.543, 0.078, 0.852, 0.802, 0.055, 'glass:#8c9390')
      }
      return true
    },
  }
}

// The two brick gables, splayed oriels, opposing flat doors and pavement
// chairs survive changes of fit-out at 32–34. See the Eddisons elevation.
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
export function coffeePair(k: Kit, w: number, wall: string, side: -1 | 1, frame: string, paint: string) {
  const brick = 'brick:#955946'
  for (const y of [6.14, 6.31]) k.box(0, y, 0.098, w, 0.078, 0.124, brick)
  const n = Math.floor(w / 0.26)
  for (let i = 0; i < n; i++) k.box(((i + 0.5) / n - 0.5) * w, 6.22, 0.114, 0.114, 0.114, 0.118, brick)
  oriel(k, 0, frame, 2.195, 2)
  attic(k, 0, frame, 2.62, wall)
  k.box(0, 7.998, 0.125, 2.19, 0.146, 0.132, brick)
  k.box(0, 6.543, 0.128, 2.39, 0.122, 0.14, stone)
  for (const x of [-0.75, -0.25, 0.25, 0.75]) k.box(x, 3.593, 0.285, 0.087, 0.217, 0.531, frame, -0.258)
  shopfront(k, w, paint, side, (span) => {
    const glass = 'cafeWindow:#dbcfaf'
    const width = span - 1.586,
      x = side * 0.566
    shopDoor(k, -side * (span / 2 - 0.794), 1.139, paint, glass)
    display(k, x, width, paint, glass, 0.537)
    for (const i of [-1, 1]) k.box(x + (i * width) / 6, 1.63, 0.157, 0.072, 2.141, 0.08, paint)
    k.box(x, 2.162, 0.157, width, 0.082, 0.083, paint)
    k.box(x, 1.071, 0.191, width - 0.086, 0.072, 0.12, '#b6855e')
    for (const i of [-1, 0, 1]) {
      const dx = x + (i * width) / 3
      k.rod(dx, 2.681, 0.144, dx, 2.02, 0.144, 0.009, iron, 6)
      k.cyl(dx, 1.942, 0.151, 0.036, 0.146, 0.136, '#b87c43', 10)
      k.ball(dx, 1.848, 0.151, 0.049, 0.058, 0.049, '#ffe8a4')
    }
    bistro(k, x)
  })
  const entry = side * (w / 2 - 0.52)
  k.box(entry, 3.12, 0.127, 1.032, 0.641, 0.158, '#272a2c')
  k.box(entry, 1.091, 0.207, 0.838, 2.223, 0.065, '#25282c')
  for (const s of [-1, 1])
    for (const y of [0.543, 1.591]) {
      k.box(entry + s * 0.193, y, 0.246, 0.306, 0.813, 0.04, '#141d25')
      k.box(entry + s * 0.193, y, 0.268, 0.247, 0.744, 0.036, '#2b3034')
    }
  k.box(entry, 1.07, 0.271, 0.32, 0.078, 0.048, 'metal:#bb985b')
  k.ball(entry + 0.341, 1.125, 0.274, 0.045, 0.045, 0.044, 'metal:#b89557')

  k.sign(entry, 3.118, 0.221, 0.636, 0.256, side < 0 ? '32A' : '34A', 'transparent', '#eccf85', 0, {
    height: 0.948,
  })
}

function bistro(k: Kit, x: number) {
  const ivory = 'metal:#e8e4d6'
  k.cyl(x, 0.731, 0.688, 0.316, 0.316, 0.044, ivory, 16)
  k.cyl(x, 0.358, 0.688, 0.042, 0.042, 0.72, ivory, 8)
  k.cyl(x, 0.025, 0.688, 0.186, 0.22, 0.053, ivory, 10)
  for (const s of [-1, 1]) {
    k.at(x + s * 0.558, 0, 0.675, 0, () => {
      k.box(0, 0.456, 0, 0.37, 0.043, 0.391, ivory)
      for (const j of [-1, 1]) {
        k.rod(s * 0.166, 0, j * 0.156, -s * 0.164, 0.461, j * 0.156, 0.018, ivory, 6)
        k.rod(-s * 0.166, 0, j * 0.156, s * 0.197, 0.474, j * 0.156, 0.018, ivory, 6)
        k.rod(s * 0.197, 0.474, j * 0.156, s * 0.222, 0.867, j * 0.156, 0.019, ivory, 6)
      }
      for (const y of [0.712, 0.825]) k.box(s * 0.214, y, 0, 0.038, 0.067, 0.353, ivory)
    })
    k.cyl(x + s * 0.151, 0.803, 0.688, 0.054, 0.044, 0.099, '#f1d9b8', 8)
  }
}
