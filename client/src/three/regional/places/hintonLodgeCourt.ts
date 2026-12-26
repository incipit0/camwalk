import type { Place } from '../placePainters'
import { alongParts, pave } from '../placeParts'
import { quad } from '../wychfieldParts'
import plan, { at } from './plans/hintonLodgeCourt'

// Hinton Lodge, west side of Baldock Way. The October 2024 view shows
// tall green fencing over timber with an entrance near the corner.
// The diagonal opening, apron, panel sizes and extent along the street
// are estimates. Keep the unseen rear garden open to the lodge.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=0pLCurFJSybpbozT6jwvFg&heading=348.3
// https://capturingcambridge.org/queen-ediths/blinco-grove/hinton-lodge-morley-memorial-school-early-years/
const green = 'enamel:#254b38'
const wire = 'matte:#214333'
const boards = ['wood:#90795f', 'wood:#99836b', 'wood:#89765f', 'wood:#978064']

export default {
  *paint(k) {
    // Flare the outer edge to both pavements. The narrower inner end
    // passes between the two stout gateposts.
    pave(
      k,
      [
        at(4.34, 4.37),
        at(4.32, 7.1),
        at(6.23, 7.1),
        at(8.82, 9.69),
        at(10.52, 7.99),
        at(7.96, 5.43),
        at(7.96, 4.37),
      ],
      -0.03,
      'aggregate:#998f81'
    )
    yield
    for (const [, line, depth, high] of plan.walls) {
      let gate = true
      yield* alongParts(k, line, 2.5, (size, i, last) => {
        const half = size / 2
        for (const x of last ? [-half, half] : [-half]) {
          const post = gate ? depth : 0.096
          k.box(x, high / 2 - 0.08, 0, post, high + 0.16, post, green)
          k.box(x, high, 0, post + 0.019, 0.049, post + 0.019, green)
          gate = false
        }

        // Close boarding with a gravel board and a capping rail.
        k.box(0, 0.05, 0, size, 0.23, 0.08, 'stone:#928b7b')
        k.box(0, 0.67, 0, size, 1.05, 0.045, 'wood:#564c3f')
        const count = Math.round(size / 0.15)
        for (let j = 0; j < count; j++) {
          const x = (j * size) / count - half
          for (const z of [-0.028, 0.028])
            quad(k, x, x + size / count - 0.011, 0.16, 1.19, z, boards[(j + i) % boards.length])
        }
        k.box(0, 1.19, 0, size, 0.072, 0.084, green)

        // Open welded mesh above the boards, with paired horizontal
        // wires at the folds. Keep the school visible through the grid.
        const uprights = Math.round(size / 0.115)
        for (let j = 1; j < uprights; j++) {
          const x = (j * size) / uprights - half
          quad(k, x - 0.008, x + 0.008, 1.21, high - 0.08, 0, wire)
        }
        for (const y of [1.34, 1.52, 1.7, 1.75, 1.93, 2.11, 2.29, 2.34, 2.52])
          quad(k, -half, half, y - 0.007, y + 0.007, 0.009, wire)
        k.box(0, high - 0.08, 0, size, 0.05, 0.046, green)
      })
    }
  },
} satisfies Place
