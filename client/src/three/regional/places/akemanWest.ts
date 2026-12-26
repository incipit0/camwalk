import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, shrub } from '../placeParts'
import { thicket, tuft } from '../ruralParts'
import plan, { at } from './plans/akemanWest'

// Double yellows seen from the Histon end in April 2026 (source in the
// plan). Lengths estimated. Start past the ramp and keep the crossing
// w969940782 clear. The regular road and its tarmac walks stay in place.
function junction(k: Kit) {
  const line = (a: number, b: number, l: number, r: number) =>
    pave(k, [at(a, l), at(a, r), at(b, r), at(b, l)], 0.001, 'marking:#cbb05e')
  for (const side of [-1, 1]) {
    const end = side < 0 ? 35.6 : 34.8
    for (const d of [2.4, 2.55]) {
      const v = d * side
      line(6.55, 9.56, v - 0.03, v + 0.03)
      line(11.58, end, v - 0.03, v + 0.03)
    }
    line(end, end + 0.06, side * 2.33, side * 2.62)
  }
}

export default {
  *paint(k) {
    junction(k)
    for (const [name, edge, depth, height] of plan.walls) {
      if (name === 'buff') {
        const stock = 'stock:#e1c698',
          coping = 'stone:#d6c9ae'
        gardenWall(k, edge, height - 0.06, stock, coping, depth - 0.06)
        // Centre the piers on the two turns. Keep both end caps
        // within the wall so they do not project into the opening.
        let first = true
        along(k, edge, 5.5, (w, _, last) => {
          const start = -w / 2 + (first ? 0.18 : 0)
          first = false
          for (const x of last ? [start, w / 2 - 0.18] : [start]) {
            k.box(x, 0.24, 0, 0.33, 0.76, 0.31, stock)
            k.box(x, 0.655, 0, 0.36, 0.07, 0.34, coping)
          }
        })
      } else if (name === 'bend' || name === 'divider') {
        thicket(k, edge, depth, height, { rough: 0.085, sprays: 2.5, size: 0.39 })
      } else {
        const tint = name === 'flats' ? '#66854b' : height > 2 ? '#567741' : '#5b7942'
        hedge(k, edge, height, depth, tint)
      }
      yield
    }

    // Lower growth at the turn behind the brickwork and just inside
    // the next garden wall. The plant forms and colours are estimates.
    for (const [u, v, h] of [
      [36.12, 7.54, 0.53],
      [36.63, 8.07, 0.61],
      [36.57, 8.86, 0.52],
      [37.36, 8.62, 0.57],
      [37.98, 9.05, 0.47],
      [38.63, 8.96, 0.51],
      [58.94, 6.81, 0.61],
      [59.62, 6.83, 0.54],
    ])
      shrub(k, ...at(u, v), h, '#6c8149')
    for (const u of [24.4, 24.6, 27.8, 31.6, 31.82, 34.7, 36.25, 36.41, 37.57])
      tuft(k, ...at(u, -4.71 - (u - 24) * 0.025), 0.18, 'grass:#88a15b')
  },
} satisfies Place
