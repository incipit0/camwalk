import { quad } from '../regional/churchillGlass'
import { doors, hall, lobby, ranges } from '../regional/churchillCollegeCentre'
import {
  band,
  bay,
  blank,
  brick,
  concrete,
  felt,
  lid,
  lights,
  shell,
  within,
  type Wall,
} from '../regional/churchillCollegeParts'
import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Entrance and southern range of the central buildings, Churchill College, by Richard
// Sheppard, Robson and Partners, 1959 to 1968.
// Brick portal, bays, bands and the flagpole: "Central Buildings Churchill College",
// undated, and Geograph 6067863, 20 February 2019. Steps, lintel and the hall behind:
// 7819019, 6 July 2024, and 5273948, 2 February 2017. Glazed bay of the Buttery: 685497,
// 8 February 2008, and 3108971, 26 August 2012. All are on Wikimedia Commons.
// Levels and set-backs: Environment Agency 1 m lidar, December 2019.
// The real landing is about 0.9 m above the forecourt, up six brick steps. The walk is flat
// here, so the way in starts at the ground instead.
// Estimated: the side towards the inner court and the glazing below the bays.
const landing = -0.33,
  top = 8.5

/** Way in between the piers: a deep lit passage below a window and a white lintel. */
function porch(k: Kit, { w }: Wall, base: number) {
  const l = 0.3,
    r = w - 0.3,
    head = 2.6,
    deep = 7
  quad(k, 0, w, base, landing, 0, brick)
  for (const [a, b] of [
    [0, l],
    [r, w],
  ])
    quad(k, a, b, landing, head, 0, brick)
  k.box(w / 2, head + 0.2, 0.06, w, 0.4, 0.2, 'matte:#e4e2da')
  band(k, w, head + 0.4, head + 1.45, 0)
  lights(k, 0, w, head + 1.45, 8, { pitch: 1.3, z: 0 })
  // Passage
  for (const s of [-1, 1])
    k.at(s < 0 ? l : r, 0, 0, (-s * Math.PI) / 2, () => {
      const [a, b] = s < 0 ? [0, deep] : [-deep, 0]
      quad(k, a, b, landing, head, 0, brick)
      for (const t of [2.2, 4.8]) {
        const x = s < 0 ? t : -t
        quad(k, x - 0.5, x + 0.5, landing, head - 0.1, 0.02, 'matte:#6e3b22')
        quad(k, x - 0.36, x + 0.36, landing + 0.9, head - 0.3, 0.03, 'glass:#58564c')
      }
    })
  k.at(0, 0, 0, 0, () => {
    lid(k, [l, -deep, r, 0], landing, 'pavers:#9a8f7f')
    lid(k, [l, -deep, r, 0], head, 'matte:#c4bba8', true)
    for (const z of [-1.4, -3.4, -5.4]) k.box(w / 2, head - 0.02, z, 1.6, 0.03, 0.14, '!#f4e8cc')
  })
  quad(k, l, r, landing, head, -deep, 'matte:#574436')
  k.at(0, 0, 0.03 - deep, 0, () => doors(k, w / 2, landing, 2, 2.2))
}

const model: BuildingDetail = {
  id: 'w148247738',
  name: 'Porters’ Lodge and Buttery, Churchill College',
  view: [-918, -951, -937.5, -958, 3],
  wall: brick,
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 50) return false
    shell(
      k,
      site,
      ranges,
      [
        // West end beside the lawn
        { at: [-14.5, 3.5, 0, 9], top: 8.7, look: 'west' },
        { at: [-12.8, 9, 0, 14.25], top: 8.7, look: 'west' },
        { at: [-7.5, 14.25, -0.4, 16.05], top: 8.7, base: 2.8, look: 'bay' },
        // Buttery below the Dining Hall
        { at: [0, 2, 17.6, 13.8], top: 8.25, look: 'bar' },
        { at: [3.3, 13.8, 17.55, 18], top: 6.3, base: 2.75, look: 'buttery' },
        { at: [17.6, 2.2, 25.75, 11.75], top: 8.25, look: 'bar' },
        // Offices, with bays standing out on both sides
        { at: [25.75, 4.05, 49.7, 14.75], top, look: 'body' },
        { at: [24, 11.75, 25.75, 14.75], top, look: 'body' },
        { at: [49.7, 4.05, 52.85, 11.95], top, look: 'body' },
        { at: [24, 14.75, 28.85, 16.6], top, base: 2.8, look: 'bay' },
        { at: [34.45, 14.75, 39.2, 16.7], top, base: 2.8, look: 'bay' },
        { at: [44.35, 14.75, 49.7, 16.8], top, base: 2.8, look: 'bay' },
        { at: [30.9, 2.55, 35.5, 4.05], top, base: 2.8, look: 'bay' },
        { at: [41.6, 2.6, 45.7, 4.05], top, base: 2.8, look: 'bay' },
        { at: [52.85, 1.6, 58.25, 16.75], top: 8.65, look: 'office' },
        { at: [58.25, 3.3, 65.05, 16.75], top: 8.65, look: 'office' },
        { at: [53, 2, 57, 7.2], base: 8.4, top: 10.2, look: 'blank' },
        // Portal
        { at: [65.05, 11.8, 69, 15.6], top: 8.95, look: 'blank' },
        { at: [65.05, 4.65, 69, 7.8], top: 8.95, look: 'blank' },
        { at: [65.05, 7.8, 66.3, 11.8], top: 8, look: 'porch' },
        { at: [65.05, 7.8, 68.6, 11.8], base: 8, top: 8.75, look: 'lintel' },
        { at: hall, top: 13, ghost: true },
        { at: [-7, -17.1, 2.7, 0], top: 0.5, ghost: true },
      ],
      (wall, base) => {
        const { look, side, w, low, top: head } = wall,
          seed = Math.round(wall.from + wall.line)
        if (look === 'porch') porch(k, wall, base)
        else if (look === 'lintel') quad(k, 0, w, low, head, 0, concrete)
        else if (look === 'blank' || w < 0.6) blank(k, wall, base)
        else if (look === 'buttery') {
          band(k, w, low, low + 1)
          lights(k, 0, w, low + 1, head - 0.75, { pitch: 1.9, z: 0.02, glass: 'glass:#59574c' })
          band(k, w, head - 0.75, head)
        } else if (look === 'office' && side === 'e' && w < 1.5) bay(k, wall, base, seed)
        else if (look === 'office' && side === 'e') blank(k, wall, base)
        else if (look === 'body' || look === 'bar') {
          if (head - low < 1.6) band(k, w, low, head)
          else if (low > 4) {
            lights(k, 0, w, low, head - 1, { pitch: 1.9, z: 0.02 })
            band(k, w, head - 1, head)
          } else if (head < 4) lobby(k, w, base, head)
          else {
            lobby(k, w, base, 2.8)
            bay(k, { ...wall, low: 2.8 }, 2.8, seed)
          }
        } else if (look === 'west' && head < 4) lobby(k, w, base, head)
        else bay(k, wall, base, seed)
      }
    )
    within(k, ranges, () => {
      // Brick piers carry the bays over the path along the lawn.
      for (const [u, v] of [
        [4.2, 17.2],
        [10.4, 17.2],
        [16.6, 17.2],
      ])
        k.box(u, 1.1, v, 0.45, 3.3, 0.45, concrete)
      k.cyl(66.4, 11.2, 13.4, 0.04, 0.06, 5, 'matte:#e8e6df', 8)
    })
    return true
  },
}
export default model
