import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { belt, mouth } from './plans/bulstrode'

// Shrubs between Wilberforce Road and Pavilion B of the Centre for Mathematical Sciences, as in the
// view from the air of about 2003 at https://www.cullinanstudio.com/project-cms.
// Their sizes and exact places are estimates, and so is the tarmac at the corner of Clarkson Road.
const greens = ['#58763f', '#6b8248', '#4d6a3c']

export default {
  *paint(k) {
    pave(k, mouth, -0.034, 'asphalt:#c6c1b7')
    yield
    for (const [i, [x, z, size]] of belt.entries()) {
      shrub(k, x, z, size, greens[((i * 5) % 7) % 3])
      if (i % 4 === 3) yield
    }
  },
} satisfies Place
