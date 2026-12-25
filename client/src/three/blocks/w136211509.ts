import type { Vec2 } from '../../geo'
import { range, stack, storeys, type Skin } from '../regional/brooksideParts'
import { gault, slate, stone, stucco } from '../regional/scroopeFront'
import {
  architrave,
  band,
  deep,
  door,
  facing,
  flight,
  guard,
  joints,
  parapet,
  row,
  sash,
  wall,
} from '../regional/trumpingtonFronts'
import type { BuildingDetail } from './types'

// The Royal Cambridge Hotel in Nos 7 to 12 Scroope Terrace, 1864, Grade II. It
// closed in 2020 for rebuilding, and no later state is recorded here. Bays,
// storeys, stucco, balconies and architraves continue the model of Nos 1 to 5
// next door, w136211520, which names its photographs. No photograph of the hotel
// itself was compared. The 1 m survey of December 2019 gives the height of
// the parapet, the ridge, the stacks and the rear wings.
// The other doors and every window at the back are estimates.
// https://capturingcambridge.org/centre/trumpington-street/royal-cambridge-hotel/
const a: Vec2 = [306.3, 708],
  b: Vec2 = [292.2, 649.5]
const wide = 60.1,
  count = 20,
  bay = wide / count,
  D = 0.4, // Pavement above the middle of the sloping site
  top = D + 12.7
const doors = [2, 6, 12, 15, 18] // The third has the porch, at the end of the mapped path.
const rear: Skin = {
  wall: gault,
  roof: slate,
  dress: stone,
  sizes: { w: 1.05 },
  glazing: 'sash',
  panes: [2, 2],
  trim: stone,
}
const model: BuildingDetail = {
  id: 'w136211509',
  name: 'Royal Cambridge Hotel',
  view: [326, 690, 300, 678, 6],
  wall: gault,
  roof: slate,
  eaves: top,
  roofRise: 0,
  facade: () => true,
  mass(k) {
    facing(k, a, b, (w) => {
      const at = Array.from({ length: count }, (_, i) => (i + 0.5) * bay),
        ground = row(at.filter((_, i) => !doors.includes(i)), D + 1.55, 1.2, 2.2, { d: 0.16 }), // prettier-ignore
        halls = row(at.filter((_, i) => doors.includes(i)), D + 0.9, 1.2, 2.9, { d: 0.25 }), // prettier-ignore
        first = row(at, D + 5.08, 1.2, 2.5),
        second = row(at, D + 9.2, 1.14, 1.8)
      wall(k, [0, w], [deep, D + 4.72], stucco, [...ground, ...halls])
      joints(k, [0, w], [1.4, 2.1, 2.8, 3.5, 4.2].map((y) => D + y), [...ground, ...halls], '#bdb399') // prettier-ignore
      wall(k, [0, w], [D + 4.72, top], gault, [...first, ...second], stucco)
      band(k, [0, w], [D + 4.62, D + 4.84], 0.09, stucco)
      band(k, [0, w], [D + 9, D + 9.15], 0.06, stucco)
      band(k, [0, w], [top - 1.25, top - 0.95], 0.16, stucco)
      band(k, [0, w], [top - 0.95, top - 0.72], 0.36, stucco)
      parapet(k, [0, w], top, gault, stone)
      for (const [i, o] of ground.entries()) sash(k, o, { cols: 3, blind: i % 5 === 1 ? 0.4 : 0, sill: stucco })
      for (const [i, o] of first.entries()) {
        sash(k, o, { cols: 3, blind: i % 6 === 2 ? 0.35 : 0, sill: '' })
        architrave(k, o, 0.18, stucco)
        k.box(o.x, o.y - 0.08, 0.24, 1.75, 0.12, 0.48, stone)
        guard(k, o, 0.44, 0.85, 0.26)
      }
      for (const [i, o] of second.entries()) {
        sash(k, o, { cols: 3, blind: i % 7 === 3 ? 0.5 : 0, sill: stucco })
        architrave(k, o, 0.16, stucco)
      }
      for (const o of halls) {
        door(k, o, '#1d1f22', { over: 0.6 })
        for (const s of [-1, 1]) k.box(o.x + s * 0.74, o.y + 1.5, 0.05, 0.22, 3, 0.1, stucco)
        k.box(o.x, o.y + 3.08, 0.12, 1.9, 0.2, 0.26, stucco)
        k.at(0, D, 0, 0, () => flight(k, o.x, 1.7, 1.5, 0.9, 5))
      }
      // Porch of the hotel
      const x = halls[2].x
      for (const s of [-1, 1]) {
        k.cyl(x + s * 1.2, D + 2.2, 1.7, 0.17, 0.2, 4.2, stucco, 12)
        k.box(x + s * 1.2, D + 0.15, 1.7, 0.5, 0.5, 0.5, stucco)
      }
      k.box(x, D + 4.45, 0.95, 3, 0.42, 1.9, stucco)
      range(k, { at: [0, w, 0.35, 12.3], eaves: D + 11.6, ridge: 16, over: -0.05, back: [
        ['w'.repeat(18), D + 9.1, 1.7],
        ['w'.repeat(18), D + 5.6, 1.7],
      ] }, rear) // prettier-ignore
      // Gable walls up to the parapet
      for (const [p, q] of [
        [
          [w, 0],
          [w, -12.3],
        ],
        [
          [0, -12.3],
          [0, 0],
        ],
      ] as [Vec2, Vec2][])
        facing(k, p, q, (d) => storeys(k, d, [deep, top - 0.4], [], rear))
      range(k, { at: [0, 6, 12.3, 16.2], eaves: 11, right: [['w', 7.6, 1.6]], back: [['w', 7.6, 1.6], ['w', 3.8, 1.6]], left: [] }, rear) // prettier-ignore
      range(k, { at: [18.3, 34.1, 12.3, 17.6], eaves: 6, right: [], back: [['.w.w.w', 3.2, 1.5]], left: [['w', 3.2, 1.5]] }, rear) // prettier-ignore
      range(k, { at: [27.6, 34.1, 17.5, 22.3], eaves: 5, right: [], back: [['ww', 1.4, 1.6]], left: [] }, rear) // prettier-ignore
      range(k, { at: [34.1, 48.6, 12.3, 18.3], eaves: 5.3, right: [['w', 1.6, 1.5]], back: [['wwww', 1.6, 1.6]], left: [] }, rear) // prettier-ignore
      range(k, { at: [58, 60.1, 12.3, 18.5], eaves: 9, right: [], back: [], left: [['w', 5.2, 1.5]] }, rear) // prettier-ignore
      for (const u of [0.5, 10, 20, 30, 40, 50, w - 0.5]) stack(k, [u, 6.3], [0.8, 2.6], [14, 17.6], gault, 6)
    })
    return true
  },
}
export default model
