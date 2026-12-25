import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  brick,
  cheek,
  concrete,
  flatRoof,
  glass,
  paintFace,
  pane,
  stained,
  timber,
  type Face,
} from '../regional/lasdunRange'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// East range and North Lodge of Fitzwilliam College, Denys Lasdun, 1961 to 1966.
// North face and canopy: Geograph 836614 (8 June 2008), 5151177 (3 June 2016),
// 6663649 and 6674901 (24 September 2019). Tree Court face: Geograph 7565841
// (6 August 2023). Roof level: 1 m lidar, December 2019. Staircase doors:
// OpenStreetMap. Heights of the bands and canopy, the slots of the east face and
// all tints are estimates.
// https://www.fitz.cam.ac.uk/buildings_architecture
// https://www.geograph.org.uk/photo/836614
// https://www.geograph.org.uk/photo/6663649
const top = 21.67,
  north = 20.95 // Roof of the lower range that meets the west side.

/** The lobby stands forward of the wall, under a flat concrete canopy. */
function lodge(k: Kit, a: Vec2, b: Vec2, ground: number) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    const w = 1.3,
      head = 2.24
    for (const s of [-1, 1]) {
      cheek(k, s * w, ground - 0.3, head, -0.95, 0, s, brick)
      cheek(k, s * (w - 0.12), ground - 0.3, head, 0, -0.3, -s, timber)
      pane(k, s > 0 ? w - 0.12 : -w, s > 0 ? w : 0.12 - w, ground - 0.3, head, 0, brick)
      k.cyl(s * (w - 0.02), (ground + head) / 2, 0.12, 0.035, 0.035, head - ground, 'metal:#b9bab6', 8)
    }
    pane(k, 0.12 - w, w - 0.12, ground - 0.3, head, -0.3, timber)
    k.box(0, 2.08, -0.13, 2 * w - 0.24, 0.32, 0.26, '#dedbd0')
    k.sign(0, 2.08, 0.004, 1.15, 0.2, 'North Lodge', '#2b2a2a', '#ece7da', 0, { height: 0.62, border: false })
    for (const s of [-1, 1]) {
      k.box(s * 0.48, ground + 0.96, -0.26, 0.92, 1.88, 0.05, '#472a1f')
      for (const x of [0.2, 0.38, 0.56, 0.74])
        pane(k, s * x - 0.05, s * x + 0.05, ground + 0.75, ground + 1.72, -0.232, glass)
      k.box(s * 0.09, ground + 1, -0.2, 0.035, 0.5, 0.05, 'metal:#c4c3bb')
    }
    // Canopy with a boarded white soffit. The posts leave the way along the wall open.
    k.box(-0.35, 2.5, 0.28, 5.5, 0.42, 2.46, concrete)
    k.box(-0.35, 2.73, 0.29, 5.6, 0.05, 2.54, 'metal:#565c60')
    k.box(-0.35, 2.282, 0.28, 4.9, 0.02, 1.9, '#e4e3dc')
    for (let i = -6; i < 7; i++) k.box(-0.35 + i * 0.36, 2.268, 0.28, 0.025, 0.012, 1.9, '#b9b8b0')
    for (const x of [-0.8, 0.8]) k.cyl(x, 2.255, 0.6, 0.09, 0.09, 0.02, '!#efe6cd', 12)
    for (const x of [-2.35, 1.45]) k.box(x, (2.3 + ground - 0.3) / 2, 1.3, 0.24, 2.6 - ground, 0.24, stained)
  })
}

const model: BuildingDetail = {
  id: 'r21032404',
  name: 'Fitzwilliam College',
  aliases: ['Fitzwilliam College North Lodge', 'Fitzwilliam College Porters’ Lodge'],
  view: [-702.3, -1294.6, -712.6, -1286.6, 3.2],
  wall: brick,
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10) return false
    const step: Vec2 = [-718.65, -1286.4]
    const faces: Face[] = [
      { line: [p[0], p[1]], top, seed: 2, ends: [1.2, 2.7] },
      { line: [p[1], p[2]], top, style: 'plain' },
      {
        line: [p[2], p[7]],
        top,
        seen: [
          [
            [1.95, 0.4, 'slot'],
            [2.95, 0.85, 'wide'],
            [4.13, 2.6, 'void'],
            [7.6, 0.4, 'slot'],
          ],
          [
            [0.5, 0.4, 'slot'],
            [4.75, 0.35, 'slot'],
            [5.85, 0.8, 'wide'],
            [7.45, 0.42, 'slot'],
          ],
          [
            [2.35, 0.35, 'slot'],
            [5.8, 0.33, 'slot'],
            [6.75, 0.8, 'wide'],
          ],
        ],
      },
      { line: [p[7], step], top, style: 'plain' },
      { line: [step, p[8]], top, from: north - 0.3, style: 'plain' },
      {
        line: [p[8], p[9]],
        top,
        style: 'windows',
        seed: 4,
        doors: [
          [6.5, 'C'],
          [22.4, 'B'],
          [38.2, 'A'],
        ],
      },
      { line: [p[9], p[0]], top, style: 'plain' },
    ]
    for (const face of faces) paintFace(k, site, face)
    const roof = top - foundationLevel(site) - 0.2
    flatRoof(k, [p[0], p[1], p[2], p[7], p[8], p[9]], roof)
    // Low vents and hatches along the middle of the roof
    for (const t of [0.16, 0.38, 0.55, 0.8])
      k.at(-742 + t * 28.5, roof + 0.2, -1233 - t * 52.5, 1.077, () =>
        k.box(0, 0, 0, 1.4, 0.4, 1, 'metal:#a5a7a4')
      )
    lodge(k, p[4], p[5], k.scope === 'building' ? 0 : -0.06)
    return true
  },
}
export default model
