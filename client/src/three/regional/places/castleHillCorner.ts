import type { Kit } from '../../kit'
import { hedge, shrub } from '../placeParts'
import type { Place } from '../placePainters'
import { beds } from './plans/castleHillCorner'

// Low planting along the foot of Babbage House, from the architects' computer views
// and the letting brochure of September 2026. The views show wider beds. The mapped
// footway leaves room for half a metre here. The kinds of plant are estimates.
const tints = ['#7d8a52', '#6f7f8a', '#8b7a9c']

function* paint(k: Kit) {
  for (const bed of beds) {
    hedge(k, bed, 0.28, 0.42, '#68803f')
    yield
    const [[x, z], [X, Z]] = bed
    const n = 11
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5 + 0.25 * Math.sin(i * 2.4)) / n
      shrub(k, x + (X - x) * t, z + (Z - z) * t, 0.42 + 0.1 * Math.sin(i * 1.7), tints[(i * 2) % 3])
      yield
    }
  }
}

export default { paint } satisfies Place
