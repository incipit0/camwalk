import type { Kit } from '../kit'
import { library, ranges } from './churchillCollegeGrids'
import { quad } from './churchillGlass'
import { band, blank, brick, concrete, lights, timber, type Block, type Wall } from './churchillCollegeParts'

// Layout shared by the central buildings of Churchill College. Two long ranges, the
// Dining Hall between them and the library group to the south-west. Limits come from the
// map, and heights from Environment Agency 1 m lidar of December 2019.

/** Outline of the Dining Hall, which stands above both ranges. */
export const hall: Block['at'] = [2.7, -19.3, 26.5, 3.6]

/** Blocks of the library group by building. Each hides walls of the others. */
const group: Record<string, Block[]> = {
  // Wolfson Hall and the entrance on the north side
  w351652667: [
    { at: [-14.45, -47.3, 13.05, -38.9], top: 8.05, look: 'bay' },
    { at: [-6.05, -50.05, 7.7, -47.3], top: 8.05, base: 2.8, look: 'bay' },
    { at: [13.05, -43.3, 21.2, -38.35], top: 8.2, look: 'drum' },
    { at: [-6.25, -39.6, 12, -36.4], top: 10.1, look: 'blank' },
    { at: [-6.25, -36.4, 7.6, -23.2], top: 8.4, look: 'blank' },
    { at: [7.6, -36.4, 12, -23.2], top: 10.7, look: 'blank' },
    { at: [12, -38.35, 17.85, -35.1], top: 7.25, look: 'blank' },
    { at: [12, -35.1, 19.85, -23.2], top: 7.25, look: 'blades' },
  ],
  // Bracken Library above the Bevin Rooms
  w148247762: [
    { at: [-18.7, -36.1, -6.25, -16.4], top: 10.35, look: 'library' },
    { at: [-16.7, -38.2, -6.25, -36.1], top: 10.35, look: 'library' },
    { at: [-19.6, -21, -18.7, -16.4], top: 10.35, base: 2.8, look: 'blank' },
    { at: [-6.25, -23.2, 0.15, -16.4], top: 9.3, look: 'blank' },
    { at: [-17, -16.4, -10.3, -14.9], top: 3.1, look: 'blank' },
    { at: [-10.3, -16.4, 0.15, 0], top: 7.3, look: 'blades' },
    { at: [-14.65, -13.25, -10.3, 0], top: 7.3, look: 'blades' },
  ],
  // Archives Centre, 1973
  w148315408: [
    { at: [0.15, -23.2, 7.6, -16.4], top: 9.3, look: 'blank' },
    { at: [7.6, -23.2, 12, -16.4], top: 10.9, look: 'blank' },
    { at: [12, -23.2, 16.35, -16.4], top: 7.25, look: 'blank' },
    { at: [16.35, -23.2, 19.75, -14.6], top: 7.25, look: 'blades' },
    { at: [0.15, -16.4, 16.35, 0], top: 7.3, look: 'blades' },
    { at: [16.35, -13, 19.7, 0], top: 7.3, look: 'blades' },
  ],
}
export const blocksOf = (id: string): Block[] =>
  Object.entries(group).flatMap(([owner, blocks]) =>
    owner === id ? blocks : blocks.map((b) => ({ ...b, ghost: true }))
  )

/** Concrete frame of an upper floor: a beam with louvres or lights below it. */
export function strip(k: Kit, w: number, y: number, Y: number, seed: number) {
  lights(k, 0.3, w - 0.3, y, Y, { pitch: 1.5, z: 0.01, drawn: seed })
}

/** Service walls: brick with a strip of lights below a concrete beam. */
export function works(k: Kit, wall: Wall, base: number, seed: number) {
  const { w, low, top } = wall
  quad(k, 0, w, base, top - 0.9, 0, brick)
  band(k, w, top - 0.9, top, 0.04)
  if (w < 3) return
  if (low < 4.3) strip(k, w, 4.7, 6.1, seed)
  if (low < 0.5)
    for (let x = 1.6; x < w - 1.6; x += 5.2) {
      k.box(x, 1.75, 0.03, 1.9, 1.3, 0.1, timber)
      quad(k, x - 0.85, x + 0.85, 1.2, 2.3, 0.085, 'glass:#39434a')
    }
}

/** Brick wall whose ends open into glazed corners on both floors. */
export function corners(k: Kit, wall: Wall, base: number) {
  const { w, top } = wall
  if (w < 9) return works(k, wall, base, 1)
  blank(k, wall, base)
  for (const [l, r] of [
    [0, 3.2],
    [w - 3.2, w],
  ])
    k.at(l, 0, 0.02, 0, () => {
      const v = r - l
      band(k, v, top - 1.2, top)
      lights(k, 0, v, 4.3, top - 1.2, { pitch: 1.1, z: 0.02 })
      band(k, v, 2.9, 4.3)
      quad(k, 0, v, base, 0.4, 0.02, concrete)
      lights(k, 0, v, 0.4, 2.9, { pitch: 1.1, z: 0.02 })
    })
}

/** Dark ground floor set back below a bay, with timber lights between brick piers. */
export function lobby(k: Kit, w: number, base: number, head: number) {
  quad(k, 0, w, base, head, 0, brick)
  for (let x = 1.5; x < w - 1; x += 3.1)
    lights(k, x - 0.9, x + 0.9, 0.3, head - 0.15, { pitch: 0.9, z: 0.01, glass: 'glass:#2c3539' })
}

/** Double doors in dark timber, with a warm hall behind the glass. */
export function doors(k: Kit, x: number, y: number, w = 1.9, h = 2.25) {
  k.box(x, y + h / 2, 0.02, w + 0.16, h + 0.1, 0.08, timber)
  for (const s of [-1, 1]) {
    quad(
      k,
      x + (s * w) / 4 - w / 4 + 0.09,
      x + (s * w) / 4 + w / 4 - 0.09,
      y + 0.12,
      y + h - 0.08,
      0.068,
      'glass:#54524a'
    )
    k.box(x + s * 0.12, y + 1.05, 0.1, 0.03, 0.5, 0.04, 'metal:#b5b2a8')
  }
  k.box(x, y + h + 0.1, 0.12, w + 0.5, 0.12, 0.3, concrete)
}

export { library, ranges }
