import { ranges } from '../churchillCollegeGrids'
import {
  band,
  blank,
  brick,
  concrete,
  lights,
  shell,
  timber,
  type Block,
  type Wall,
} from '../churchillCollegeParts'
import { quad } from '../churchillGlass'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'

// Lodge and rooms north-west of the Dining Hall, Churchill College, Cambridge, by Richard
// Sheppard, Robson and Partners, 1960s.
// Brick, concrete bands and timber lights in the corners: Geograph 6572120, 26 May 1968,
// on Wikimedia Commons, which shows the south side from a distance.
// Outlines: OpenStreetMap. Heights: Environment Agency 1 m lidar, December 2019.
// Estimated: every opening, the sides away from the lawn, and the row of garages.

const lodge: Block[] = [
  { at: [-18.1, -61.6, -12.4, -52.3], top: 6.2 },
  { at: [-12.4, -60.1, -1.1, -53.8], top: 6.2 },
  { at: [-9.8, -63.3, -6.5, -60.1], top: 6.2 },
  { at: [-1.1, -69.8, 4.6, -54.3], top: 6.2 },
  { at: [4.6, -74.2, 11.4, -67.6], top: 2.7, look: 'garage' },
]
const rooms: Block[] = [
  { at: [-5, -46.1, 0.2, -40], top: 7.4 },
  { at: [-1, -54.3, 4.4, -46.1], top: 7.4 },
  { at: [0.2, -46.1, 4.4, -40], top: 7.4 },
  { at: [4.4, -51.1, 9.3, -47.7], top: 7.4 },
  { at: [4.4, -47.7, 12, -40], top: 3.6 },
  { at: [0.2, -40, 7, -36.05], top: 4.6 },
]
const ghosts = (blocks: Block[]) => blocks.map((b) => ({ ...b, ghost: true }))

/** Two storeys of brick. Lights stand in pairs of floors with a concrete band between them. */
function front(k: Kit, wall: Wall, base: number, seed: number) {
  const { w, low, top } = wall
  if (w < 2.6 || low > 4) return blank(k, wall, base)
  quad(k, 0, w, base, top - 0.55, 0, brick)
  band(k, w, top - 0.55, top, 0.04)
  const two = top > 5,
    n = Math.max(1, Math.floor(w / 4.6)),
    pitch = w / n
  if (two && low < 2) band(k, w, 2.55, 3, 0.02)
  for (let i = 0; i < n; i++) {
    const wide = (i + seed) % 2 ? 1 : Math.min(2.9, pitch - 1.2),
      x = (i + 0.5) * pitch
    if (two) lights(k, x - wide / 2, x + wide / 2, top - 2.2, top - 0.6, { pitch: 1, z: 0.01, drawn: seed })
    if (low < 1)
      lights(k, x - wide / 2, x + wide / 2, i % 2 ? 0.5 : 0.95, two ? 2.5 : Math.min(2.5, top - 0.6), {
        pitch: 1,
        z: 0.01,
        drawn: seed + 1,
      })
  }
}
/** Pair of boarded garage doors. */
function gate(k: Kit, x: number, w: number) {
  quad(k, x - w / 2, x + w / 2, -0.1, 2, 0.02, timber)
  for (let i = 1; i < 6; i++) k.box(x - w / 2 + (i * w) / 6, 0.95, 0.03, 0.03, 2.05, 0.02, 'matte:#6d4630')
}

export default {
  homes: {
    w148247873: (k, site) =>
      shell(k, site, ranges, [...lodge, ...ghosts(rooms)], (wall, base) => {
        if (wall.look !== 'garage') return front(k, wall, base, Math.abs(Math.round(wall.line)))
        blank(k, wall, base)
        if (wall.side === 'e' && wall.w > 5) for (const x of [1.75, wall.w - 1.75]) gate(k, x, 2.6)
      }),
    w148247819: (k, site) =>
      shell(k, site, ranges, [...rooms, ...ghosts(lodge)], (wall, base) =>
        front(k, wall, base, Math.abs(Math.round(wall.line)) + 1)
      ),
    w148247815: (k, site) =>
      shell(k, site, ranges, [{ at: [23.4, -73, 28.6, -52.3], top: 2.55 }], (wall, base) => {
        const { w, side } = wall
        if (side !== 'e') return blank(k, wall, base, 0.3)
        // Row of doors between brick piers, facing the service road
        quad(k, 0, w, base, 2.25, 0, brick)
        k.box(w / 2, 2.4, -0.02, w + 0.1, 0.3, 0.16, concrete)
        for (let i = 0; i < 7; i++) gate(k, (i + 0.5) * (w / 7), 2.4)
      }),
  },
} satisfies Place
