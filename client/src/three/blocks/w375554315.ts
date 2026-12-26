import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { boards, brick, frame, light, pane, plane, red, shadow, steel } from '../regional/girtonGreen'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Girton Green's low round building faces the railings and tables of
// places/girtonGreen.ts. Continue the ranges' grey-green boards and frames.
// Hugh Venables, 1 September 2012 https://www.geograph.org.uk/photo/3154159
// https://www.abbeyfieldengland.com/media/aprlpwlv/cambridge-girton-green_house-brochure-als-web.pdf#page=5
// The seventeen facets follow OpenStreetMap and the rise is from the EA
// 1 m survey fit. The glazing pattern, roof seams and door on the terrace
// are estimates. The entrance link covers part of face 5 and all of face 6.
const metal = 'metal:#637783'
const seam = 'metal:#82929a'

function cap(k: Kit, outline: Vec2[]) {
  // A broad arc in section, turning down to a projecting rim.
  const cx = -1928.25,
    cz = -2963.15
  const crown: P3 = [cx, 6.7, cz]
  const ring = (factor: number, y: number) =>
    outline.map(([x, z]): P3 => [cx + factor * (x - cx), y, cz + factor * (z - cz)])
  const inner = ring(0.42, 6.12),
    lip = ring(1.035, 4.4),
    trim = ring(1.035, 4.17),
    wall = ring(0.99, 4.17)
  outline.forEach((_, i) => {
    const j = (i + 1) % outline.length
    plane(k, [lip[i], lip[j], inner[j], inner[i]], metal)
    plane(k, [inner[i], inner[j], crown], metal)
    sheet(k, [trim[i], trim[j], lip[j], lip[i]], frame)
    sheet(k, [trim[j], trim[i], wall[i], wall[j]], boards)
    k.rod(...lip[i], ...inner[i], 0.035, seam, 5)
    k.rod(...inner[i], ...crown, 0.035, seam, 5)
    k.rod(...lip[i], ...lip[j], 0.072, frame, 6)
  })
}

const model: BuildingDetail = {
  id: 'w375554315',
  name: 'Girton Green, round pavilion',
  partOf: 'w375554327',
  view: [-1946.3, -2946.4, -1935.35, -2952.7, 3.6],
  eaves: 4.4,
  roofRise: 2.3,
  mass(k, site) {
    if (site.points.length !== 17) return false
    walls(k, site, 4.4, (face, base, i) => {
      const { w, h } = face
      pane(k, 0, (h + base) / 2, 0, w, h - base, brick)
      pane(k, 0, (0.23 + base) / 2, 0.008, w, 0.23 - base, red)
      // Boarded spandrel below the continuous metal edge.
      pane(k, 0, 3.8, 0.012, w, 0.92, boards)
      for (const y of [3.35, 3.54, 3.73, 3.92, 4.11]) pane(k, 0, y, 0.017, w, 0.022, shadow)
      if (i === 6) return
      if (i === 4) {
        const at = threshold(k, site, face, 0)
        const sill = Math.max(0.045, at + 0.03)
        k.box(0, (base + sill) / 2, 0.12, 2.98, sill - base, 0.39, frame)
        light(k, 0, sill, 2.89, 3.32 - sill, 4, [0.69], false)
        for (const x of [-0.13, 0.13]) k.rod(x, sill + 0.83, 0.103, x, sill + 1.31, 0.103, 0.019, steel, 6)
      } else if (i === 5) light(k, 1.28 - w / 2, 0.47, 1.92, 2.85, 2, [0.6])
      else if (i >= 7 && i <= 12) {
        // Smaller windows on the garden return between the two ranges.
        light(k, 0, 1.03, w - 1.18, 2.12, w > 4.9 ? 3 : 2, [0.64])
      } else light(k, 0, 0.47, w - 0.58, 2.85, w > 5.5 ? 5 : 3, [0.6])
      if ([0, 3, 8, 12, 15].includes(i)) {
        const x = w / 2 - 0.135
        k.rod(x, 4.18, 0.35, x, 3.84, 0.089, 0.052, frame, 6)
        k.rod(x, 3.85, 0.089, x, base, 0.089, 0.052, frame, 6)
      }
    })
    cap(k, site.points)
    return true
  },
}
export default model
