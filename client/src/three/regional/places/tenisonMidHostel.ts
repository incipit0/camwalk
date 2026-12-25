import type { Place } from '../placePainters'
import { along, pave, shrub } from '../placeParts'
import { chain, front, shrubs } from './plans/tenisonMidHostel'

// Forecourt of YHA Cambridge, 97 Tenison Road: tarmac before the entrance with one marked bay at its
// north end, and a bed with shrubs behind low posts and a chain before the brick house.
//
// Seen: photographs of 11 and 16 May 2020 on
// https://capturingcambridge.org/petersfield/tenison-road/97-tenison-road/
// Estimates: all positions within about a metre and the kinds of shrub.
const iron = 'metal:#2a2d2f'

export default {
  *paint(k) {
    pave(
      k,
      [front(0.3, 0.02), front(10.4, 0.02), front(11.6, 0.02), front(11.6, 6.05), front(0.3, 7.05)],
      -0.004,
      'asphalt:#a9a69f'
    )
    pave(k, [front(4.4, 0.03), front(11.4, 0.03), front(11.4, 1.9), front(4.4, 1.9)], 0.004, 'flags:#cfc6b5')
    pave(k, [front(11.7, -0.9), front(19.8, -0.9), front(19.8, 3.7), front(11.7, 4.5)], -0.006, '#5b4a3a')
    for (const u of [0.7, 3.6])
      pave(k, [front(u, 1), front(u + 0.1, 1), front(u + 0.1, 6.2), front(u, 6.2)], 0.004, 'marking:#e8e6df')
    yield
    for (const [[x, z], size] of shrubs) {
      shrub(k, x, z, size)
      yield
    }
    along(k, chain, 1.4, (size, _, last) => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2])
        k.cyl(x, 0.25, 0, 0.05, 0.055, 0.75, '#8a7a64', 8)
      for (const s of [-1, 1]) k.box((s * size) / 4, 0.44, 0, size / 2, 0.025, 0.025, iron, 0, 0, s * 0.2)
    })
  },
} satisfies Place
