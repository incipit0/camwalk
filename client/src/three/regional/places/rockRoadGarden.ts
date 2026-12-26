import { terrain } from '../../kit'
import type { Place } from '../placePainters'
import { along, gardenWall, hedge, pave, shrub } from '../placeParts'
import plan, { at } from './plans/rockRoadGarden'

// The railings, wall and gate at no. 69 form part of the 2017 designation.
// The 2012 view shows a blue nameboard and the 2013 photograph the planted
// garden beyond the reading room. Gate spacing, paths and trees are estimates.
// https://friendsofrockroadlibrary.wordpress.com/governance/library-history/
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2014/10/rock_road_library4.pdf#page=4
const iron = 'enamel:#313936',
  stone = 'stone:#cfc8ba'

const place: Place = {
  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'garden') hedge(k, line, height, depth, '#577243')
      else {
        gardenWall(k, line, 0.39, 'brick:#ad7259', stone, depth)
        along(k, line, 2.3, (w, _, last) => {
          for (const y of [0.552, height - 0.061]) k.box(0, y, 0, w, 0.049, 0.045, iron)
          for (const x of last ? [-w / 2, w / 2] : [-w / 2])
            k.box(x, height / 2 + 0.21, 0, 0.07, height - 0.355, 0.07, iron)
          const bars = Math.max(2, Math.round(w / 0.145))
          for (let i = 1; i < bars; i++)
            k.box((i / bars - 0.5) * w, (height + 0.43) / 2, 0, 0.021, height - 0.43, 0.025, iron)
        })
      }
      yield
    }
    // Keep the paving beneath the raised edge of the public footway.
    pave(k, [at(4.16, -0.02), at(6.32, -0.02), at(6.32, 6.99), at(4.16, 6.99)], -0.034, 'flags:#d3cbbc')
    terrain(k, () => {
      for (const u of [4.22, 6.2]) {
        const [x, z] = at(u, 6.32)
        k.box(x, 0.611, z, 0.287, 1.438, 0.287, 'brick:#ac7456', 0, -1.415)
        k.box(x, 1.377, z, 0.364, 0.097, 0.364, stone, 0, -1.415)
      }
      const [x, z] = at(-3.63, 6.32)
      k.at(x, 0, z, -1.415, () => {
        for (const s of [-1, 1]) k.box(s * 0.86, 1.209, 0, 0.056, 1.484, 0.056, iron)
        k.box(0, 1.626, 0.049, 2.216, 0.642, 0.07, 'enamel:#204674')
        k.sign(0, 1.626, 0.089, 2.09, 0.357, 'Rock Road Library', 'transparent', '#f5f7ee', 0, {
          font: 'Arial,sans-serif',
          weight: 500,
        })
      })
    })
    yield
    for (const x of [-5.85, -4.22, -2.84, -1.37, 0.21, 1.68, 3.05])
      shrub(k, ...at(x, 5.28), 0.76 + Math.abs(x) * 0.04, x > 0 ? '#587b49' : '#77864b')
    yield
    // The new double doors open to a small paved terrace and a lawn.
    pave(k, [at(-4.5, -25.5), at(3.8, -25.5), at(3.8, -28.63), at(-4.5, -28.63)], -0.033, 'flags:#c4bba8')
    pave(k, [at(-5.8, -28.6), at(5.86, -28.6), at(5.86, -39.25), at(-5.8, -39.25)], -0.047, 'grass:#95ab60')
    for (const z of [-29.92, -31.7, -33.13, -34.63, -36.27, -37.85]) {
      shrub(k, ...at(5.09, z), 0.94, '#547343')
      shrub(k, ...at(-5.03, z), 0.81, '#869553')
      yield
    }
  },
}
export default place
