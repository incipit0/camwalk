import type { Place } from '../placePainters'
import { hedge, shrub } from '../placeParts'
import { thicket } from '../ruralParts'
import plan from './plans/whitehouseLane'

export default {
  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      if (name === 'court') hedge(k, line, height, depth, '#785442')
      else thicket(k, line, depth, height, { rough: 0.15, sprays: 4, size: 0.78 })
      yield
    }
    shrub(k, -1604.63, -2072.65, 1.65, '#67833e')
    shrub(k, -1603.64, -2074.51, 1.92, '#577343')
    shrub(k, -1607.07, -2070.83, 0.91, '#839344')
    yield
  },
} satisfies Place
