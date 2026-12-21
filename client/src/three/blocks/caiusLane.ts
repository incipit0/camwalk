import type { Kit } from '../kit'
import type { Elevation } from './types'
import { buildingLevel, wallFooting } from '../foundations'
import { panel } from '../wallPanel'
import { shadedReveal } from '../trinityReveal'
import { iron } from './garretWindows'

// The narrow side of the lane is defined by the high pale basement,
// barred openings and a succession of pale, collared downpipes.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf pp.1,4–5
const stone = 'stone:#ac906d'
const coping = 'portland:#bca387'
const pipe = 'metal:#858384'

// The lane falls over half a metre below the Hall's origin. Continue
// the projecting masonry down to the same footing as the shell behind it.
// Keep sills level and independent building exports on their own floor.
export function laneFooting(k: Kit, id: string, { a, b }: Elevation) {
  return k.scope === 'district' ? wallFooting(a, b, buildingLevel(id), 0) : 0
}

export function waterTable(k: Kit, w: number, h: number, base: number) {
  k.box(0, (1.24 + base) / 2, 0.027, w, 1.24 - base, 0.109, 'portland:#c5ad8f')
  k.box(0, (0.187 + base) / 2, 0.086, w, 0.187 - base, 0.036, 'stone:#7c725e')
  k.box(0, 1.21, 0.091, w, 0.074, 0.173, stone)
  k.box(0, 1.298, 0.063, w, 0.135, 0.273, coping, 0.14)
  k.box(0, h - 0.278, 0.061, w, 0.101, 0.156, stone)
  k.box(0, h - 0.124, 0.061, w, 0.209, 0.25, coping)
}

export function downpipe(k: Kit, x: number, h: number, base: number) {
  k.cyl(x, h / 2, 0.188, 0.061, 0.061, h, pipe, 8)
  k.cyl(x, (1.05 + base) / 2, 0.186, 0.092, 0.095, 1.05 - base, stone, 8)
  for (let y = 1.023; y < h; y += 2.382) {
    k.cyl(x, y, 0.188, 0.083, 0.081, 0.073, pipe, 8)
    k.box(x, y, 0.098, 0.247, 0.051, 0.147, pipe)
  }
  k.box(x, h - 0.39, 0.161, 0.274, 0.294, 0.308, pipe)
}

export function vent(k: Kit, x: number) {
  panel(k, x, 0.518, 0.108, 0.611, 0.824, '#3f3830')
  for (let i = -1; i <= 1; i++) k.box(x + i * 0.164, 0.518, 0.144, 0.027, 0.851, 0.04, iron)
  k.box(x, 0.508, 0.157, 0.626, 0.024, 0.025, iron)
  k.box(x, 0.941, 0.117, 0.779, 0.081, 0.117, coping)
}

export function grille(k: Kit, x: number, width: number, h: number) {
  k.at(x, 1.796, 0, 0, () => {
    panel(k, 0, h / 2, 0.048, width, h, 'glass:#555457')
    panel(k, 0, h * 0.557, 0.06, width, 0.034, '#cbc4b5')
    shadedReveal(k, 0, [width / 2 - 0.086, 0.051], [width / 2, 0.164], h, stone, 0.23)
    for (const s of [-1, 1]) k.box(s * (width / 2 + 0.041), h / 2, 0.086, 0.094, h, 0.173, stone)
    k.box(0, h + 0.089, 0.083, width + 0.251, 0.197, 0.175, stone)
    k.box(0, -0.054, 0.122, width + 0.237, 0.131, 0.263, coping, 0.173)
    const bars = width < 1 ? 4 : 6
    for (let i = 0; i < bars; i++) {
      const u = width * ((i + 0.5) / bars - 0.5)
      k.box(u, h / 2 - 0.109, 0.196, 0.024, h - 0.154, 0.027, iron)
      k.rod(u, h - 0.211, 0.196, u, h - 0.078, 0.306, 0.015, iron, 4)
      k.box(u, h - 0.067, 0.307, 0.054, 0.054, 0.056, iron, 0, 0, Math.PI / 4)
    }
    for (const y of [h * 0.153, h - 0.337]) k.box(0, y, 0.198, width + 0.153, 0.039, 0.033, iron)
  })
}
