import type { Place } from '../placePainters'
import { hedge, lampColumn } from '../placeParts'
import plan, { lamps } from './plans/stanleyRoad'

export default {
  *paint(k) {
    for (const [, line, depth, height] of plan.walls) {
      hedge(k, line, height, depth, height < 1.5 ? '#607b42' : '#486637')
      yield
    }
    for (const { point, yaw } of lamps) {
      lampColumn(k, ...point, yaw, 5.7)
      yield
    }
  },
} satisfies Place
