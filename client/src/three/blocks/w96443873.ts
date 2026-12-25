import { foundationLevel, wallProfile } from '../foundations'
import { panel, sheet } from '../regional/homeFinish'
import { black, buff, deck, facing, felt, ribbon, tower, type Span } from '../regional/carlyleParts'
import type { BuildingDetail } from './types'

// Carlyle House, three storeys of offices beside Henry Giles House and first
// built as its extension. Still in use when an added storey was considered in
// April 2021. The extra storey and the rear wing of that scheme are left out, because no
// record was found that they were built.
// https://democracy.cambridge.gov.uk/documents/s55419/2003843FUL%20-%20Report.pdf
// Eaves and roof plant: Environment Agency 1 m lidar, 11 December 2019.
// No clear photograph was found. Brown brick between white window bands follows
// the side of Henry Giles House along the same road (4 March 2000). The entrance,
// the number of windows and the rear are estimates.
// https://www.cambridge2000.com/cambridge2000/html/0003/P3040235.html
const top = 10
const floors = [0.05, 3.35, 6.65]
const model: BuildingDetail = {
  id: 'w96443873',
  name: 'Carlyle House',
  view: [149.6, -1087.6, 158, -1094.6, 4.5],
  wall: 'brick:#c49a78',
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    const level = foundationLevel(site)
    p.forEach((a, i) => {
      const b = p[(i + 1) % 4]
      const { base } = wallProfile(a, b, level, -0.12)
      facing(k, a, b, (w) => {
        panel(k, 0, w, base, top, 0, buff)
        k.box(w / 2, top - 0.02, -0.12, w + 0.1, 0.44, 0.34, '#e4e4de')
        if (i % 2 === 0) {
          // Ends, with one column of small windows.
          for (const y of floors) ribbon(k, [w / 2 - 0.8, w / 2 + 0.8], [y + 1, y + 2.4], { panes: 1, n: i })
          return
        }
        const door: Span | undefined = i === 3 ? [w - 7.4, w - 3.6] : undefined
        floors.forEach((y, f) => {
          const parts: Span[] = !f && door ? [[0.9, door[0] - 0.5]] : [[0.9, w - 0.9]]
          for (const [l, r] of parts)
            ribbon(k, [l, r], [y + 0.95, y + 2.7], { panes: Math.round((r - l) / 1.5), n: f * 5 + i })
        })
        if (!door) return
        const [l, r] = door,
          foot = base + 0.3
        sheet(k, l, r, foot, 2.75, 0.02, 'matte:#e4e4de')
        for (let j = 0; j < 3; j++) {
          const each = (r - l) / 3
          sheet(k, l + j * each + 0.06, l + (j + 1) * each - 0.06, foot + 0.06, 2.62, 0.035, 'glass:#3d4a57')
        }
        k.box((l + r) / 2, 2.9, 0.7, r - l + 0.8, 0.22, 1.5, '#e4e4de')
        k.box((l + r) / 2, foot - 0.08, 0.6, r - l, 0.2, 1.2, '#bdb5a6')
      })
    })
    deck(k, p, top - 0.1, felt)
    // Plant and the head of the stair stand back from the edge.
    facing(k, p[3], p[0], (w) => {
      tower(k, w * 0.7, -6.8, 6.5, 5, [top - 0.1, top + 2.5], buff, black)
      k.box(w * 0.3, top + 0.6, -8, 3.4, 1.3, 2.2, 'metal:#a3a6a7')
    })
    return true
  },
}
export default model
