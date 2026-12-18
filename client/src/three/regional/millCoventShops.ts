import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { sash, stack } from './millNorth'
import { shopRoof } from './millParadeRoof'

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
  gutter?: 'plain' | 'banded'
  end?: 'east' | 'west' | 'both'
  corner?: (k: Kit, w: number) => void
}

export function coventShop(
  { front, wall, eaves, ridge, chimney, gutter, end, corner }: Shop,
  draw: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'extra' | 'facade'> {
  const pitch = { eaves, ridge, run: 4.08, slate, radius: 0.086, cap: iron, cross: !!corner }
  return {
    wall,
    eaves,
    roof: slate,
    roofRise: 0,
    extra(k, { points }) {
      const roof = shopRoof(k, points, front, pitch)
      if (!roof) return
      const { a, b, c, d, e, f, left, right } = roof
      if (end === 'east' || end === 'both') k.tri(a, b, c, wall)
      if (end === 'west' || end === 'both') k.tri(d, f, e, wall)
      if (chimney) k.at(...b, yawOf(left, right), () => stack(k, 0, 0, 0, wall, 3))
    },
    facade(k, { a, b, w }) {
      if (near(a, ...front)) {
        if (!corner) {
          if (gutter) {
            // Nos 30 and 32 have round gutters, with a stone band below No 30.
            if (gutter === 'banded') k.box(0, eaves - 0.166, 0.029, w - 0.037, 0.168, 0.117, stone)
            k.box(0, eaves - 0.053, 0.042, w - 0.022, 0.108, 0.109, iron)
            k.rod(-w / 2, eaves - 0.014, 0.128, w / 2, eaves - 0.014, 0.128, 0.064, iron, 8)
          } else {
            k.box(0, eaves - 0.14, 0.029, w, 0.168, 0.117, stone)
            k.box(0, eaves, 0.079, w, 0.137, 0.231, iron)
          }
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

// Chairs in the window bays at 32–34. See the Eddisons elevation.
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
export function bistro(k: Kit, x: number) {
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
