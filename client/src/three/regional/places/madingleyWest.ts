import type { Vec2 } from '../../../geo'
import { hedgeEnds } from '../madingleyRoad'
import type { Place } from '../placePainters'
import { thicket } from '../ruralParts'
import plan from './plans/madingleyWest'

// Trees and hedges on both sides of Madingley Road, west of Conduit Head Road.
// The road itself is in madingley.ts.
// Heights and positions: Environment Agency 1 m survey, about December 2019.
// Tall growth against the north path, 25 February 2008:
//   https://www.geograph.org.uk/photo/703830
// Clipped hedge at the access and the dark evergreens opposite, 8 December 2017:
//   https://www.geograph.org.uk/photo/6717838 and /6717841
// Species are estimated. Growth since 2019 was not checked.
const place: Place = {
  at: [-1938, -1026],
  reach: 34,
  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      // Leaves face the right of each line, which is the road.
      const run = line as Vec2[]
      thicket(
        k,
        run,
        depth,
        height,
        name.startsWith('clipped') ? { rough: 0.05, sprays: 11, size: 0.45 } : { sprays: 9, size: 0.8 }
      )
      hedgeEnds(k, run, depth, height, name.startsWith('clipped') ? 0.45 : 0.75)
      yield
    }
  },
}
export default place
