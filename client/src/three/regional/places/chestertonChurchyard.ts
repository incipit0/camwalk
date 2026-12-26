import type { Kit } from '../../kit'
import { glebeHouse, oldManorHouse } from '../chestertonHouses'
import type { Place } from '../placePainters'
import { alongParts, pave } from '../placeParts'
import plan from './plans/chestertonChurchyard'

const coping = 'stone:#cdc2ac'
const stock = 'stock:#b19c7c'

function headstone(k: Kit, w: number, d: number, h: number) {
  const stone = h > 1 ? 'stone:#b3ad9e' : h > 0.88 ? 'stone:#bdb7a8' : 'stone:#908e81'
  const radius = w * 0.47
  if (h > 0.872) {
    k.box(0, (h - radius) / 2 - 0.08, 0, w, h - radius + 0.161, d, stone)
    k.cyl(0, h - radius, 0, radius, radius, d - 0.006, stone, 12, Math.PI / 2)
    k.box(0, 0.069, 0, w + 0.114, 0.144, d + 0.088, stone)
  } else {
    k.box(0, h / 2 - 0.07, 0, w, h + 0.104, d, stone)
    k.box(0, h - 0.034, 0, w * 0.901, 0.069, d - 0.008, stone)
  }
}

export default {
  homes: { w131313410: glebeHouse, w135896224: oldManorHouse },
  *paint(k) {
    for (const [name, line, d, h] of plan.walls) {
      yield* alongParts(k, line, 2.55, (w, i, last) => {
        if (name.startsWith('glebe')) {
          k.box(0, h / 2 - 0.134, 0, w + 0.005, h + 0.216, d, stock)
          k.box(0, h - 0.106, 0, w + 0.011, 0.102, d + 0.026, 'stock:#baa583')
          k.box(0, h - 0.026, 0, w + 0.017, 0.076, d + 0.082, coping)
          if (last) {
            k.box(w / 2 - 0.105, h / 2 + 0.021, 0, 0.458, h + 0.21, d + 0.085, stock)
            k.box(w / 2 - 0.105, h + 0.137, 0, 0.497, 0.086, d + 0.119, coping)
          }
        } else if (name.startsWith('churchyard')) {
          const low = h * (i === 1 || i === 4 ? 0.475 : 0.687)
          k.box(0, low / 2 - 0.152, 0, w + 0.006, low + 0.304, d, 'rubble:#b2a793')
          k.box(
            0,
            (low + h) / 2 - 0.058,
            0,
            w + 0.004,
            h - low - 0.114,
            d - 0.029,
            i % 3 === 0 ? 'brick:#9d6d55' : stock
          )
          k.box(0, h - 0.059, 0, w - 0.011, 0.125, d + 0.076, coping)
        } else headstone(k, w, d, h)
      })
    }
    // Flagged threshold of St Andrew's Hall between the mapped footway
    // to the foyer and the short drive. Width and taper estimated.
    k.at(1545.4, 0, -1232.6, -0.73, () => {
      pave(
        k,
        [
          [20.85, -9.64],
          [23.56, -9.64],
          [26.42, -5.965],
          // Follow the oblique end of w114457679 and carry the lower
          // flags 75 mm beneath the full 3.6 m width of the drive.
          [30.251, -5.436],
          [30.324, -5.453],
          [31.135, -1.945],
          [31.062, -1.928],
          [26.414, -1.413],
          [23.826, -0.169],
          [20.85, -0.169],
        ],
        -0.023,
        'flags:#cdc5b6'
      )
    })
  },
} satisfies Place
