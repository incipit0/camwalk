import {
  edges,
  footways,
  forecourt,
  furniture,
  garden,
  glasshouses,
  kiosk,
  markings,
  planting,
  surfaces,
} from '../botanicGround'
import { parade, paradeShop } from '../hillsParade'
import { lifted } from '../huntingdonRoad'
import type { Place } from '../placePainters'
import { gate, gateSigns, homecoming, longBench, milestone, railings } from '../warMemorial'
import * as plan from './plans/botanicCorner'

// The corner of Hills Road and Station Road: the junction west of x 944, the
// Cambridgeshire war memorial, the forecourt and car park of Botanic House, the
// shops at 55 to 59 Hills Road and the edge of the Botanic Garden.
// Kerbs and trees: Environment Agency 1 m lidar composite, 2022. Islands: site
// plan of October 2025 in 25/04039/FUL. Paint, railings, planting and furniture:
// photographs of May 2014 to July 2023. The exact places of posts, bays, hedges,
// the milestone and the memorial (within 1 m) are estimates.
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// https://www.geograph.org.uk/photo/4147382
// https://www.geograph.org.uk/photo/7049695
// https://www.geograph.org.uk/photo/7836269
const place: Place = {
  *paint(k) {
    for (const parts of [garden, surfaces, footways, forecourt, edges, markings]) yield* lifted(k, parts(k))
    yield* furniture(k)
    yield* planting(k)
    homecoming(k, plan.memorial.at, plan.memorial.yaw)
    yield
    yield* railings(k, plan.northRail)
    yield* railings(k, plan.southRail)
    gate(k, plan.leaves)
    yield* longBench(k, plan.bench)
    milestone(k, plan.milestone, 0.6)
    gateSigns(k, plan.banner, plan.notice)
  },
  homes: {
    ...Object.fromEntries(parade.map((id) => [id, paradeShop])),
    w507285161: kiosk,
    w141329843: glasshouses,
  },
}
export default place
