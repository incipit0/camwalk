import { city, type Vec2 } from './index'
import { standingEyeHeight } from '../three/motor'
import { collegePoint, collegeYaw } from '../three/pembrokePlan'

// An OSM point can lie inside a wall. Keep the physical subject, the
// approach and the local +Z normal of the model distinct. Heights and
// orientations are estimates in the same metre grid as the façades.
export type LandmarkSite = {
  id: string
  name: string
  pos: Vec2
  view: Vec2
  yaw: number
  y: number
  pitch: number
  aliases: string[]
  address: string
  connected: boolean
}
type Anchor = Omit<LandmarkSite, 'pitch' | 'view' | 'connected'> & { view?: Vec2; connected?: boolean }
function anchor(a: Anchor): LandmarkSite {
  const view = a.view ?? city.pois.find((node) => node.id === a.id)!.point
  const d = Math.hypot(view[0] - a.pos[0], view[1] - a.pos[1])
  return { connected: true, ...a, view, pitch: Math.atan2(a.y - standingEyeHeight, d) }
}

export const landmarkSites: LandmarkSite[] = [
  anchor({
    id: 'n1498617952',
    name: 'William Pitt the Younger',
    aliases: ['William Pitt', 'Pitt the Younger', 'Pitt statue', 'William Pitt statue'],
    address: 'Pembroke College · Library',
    pos: [126.4, 263.65],
    yaw: -2.683,
    y: 1.8,
  }),
  anchor({
    id: 'n1619379284',
    name: 'Christopher Marlowe & John Fletcher',
    aliases: [
      'Marlowe',
      'Christopher Marlowe',
      'John Fletcher',
      'Marlowe and Fletcher',
      'Marlowe plaque',
      'Christopher Marlowe and John Fletcher',
    ],
    address: 'Corpus Christi College · Old Court · Teleport access',
    pos: [46.45, 62.35],
    yaw: 0.068,
    y: 2.05,
    connected: false,
  }),
  anchor({
    id: 'n2384369088',
    name: 'Cross of All Saints’ Church',
    aliases: ['All Saints Cross', 'All Saints Church cross', 'All Saints memorial cross', 'All Saints Garden'],
    address: 'All Saints’ Garden · Trinity Street',
    pos: [44.48, -392.08],
    yaw: -1.571,
    y: 2.35,
  }),
  anchor({
    id: 'n4450192813',
    name: 'DNA Double Helix 1953',
    aliases: [
      'DNA',
      'DNA plaque',
      'Double helix',
      'DNA double helix',
      'Watson and Crick',
      'Crick and Watson',
      'DNA memorial',
    ],
    address: 'The Eagle · 8 Bene’t Street',
    // The wall photograph shows the disc on the pier between the two
    // sashes, west of the passage. The mapped point lands on the glass.
    pos: [41.63, 9.51],
    view: [40.18, 6.08],
    yaw: 0.396,
    y: 1.94,
  }),
  anchor({
    id: 'n4450192814',
    name: 'Little Germany',
    aliases: ['Little Germany plaque', 'Little Germany memorial'],
    address: 'Scott’s Building · Trumpington Street',
    pos: [-2.64, 33.78],
    view: [-7.136, 34.14],
    yaw: 1.661,
    y: 2.7,
  }),
  // The source node is out on the lawn. The tablets are further west
  // under Hitcham Cloister. Look straight through the fourth arch.
  // https://www.pem.cam.ac.uk/sites/default/files/wp-content/uploads/2014/08/Pembroke-College-Cambridge-the-dead-of-the-war-of-1914-1918-2.pdf#page=1
  anchor({
    id: 'n4648698354',
    name: 'Pembroke College’s War Memorial',
    aliases: [
      'Pembroke war memorial',
      'Pembroke College war memorial',
      'Hitcham Cloister',
      'Hitcham Cloisters',
    ],
    address: 'Pembroke College · Hitcham Cloister',
    pos: collegePoint(8.8, 28.46),
    view: collegePoint(3.556, 28.46),
    yaw: collegeYaw + Math.PI / 2,
    y: 1.669,
  }),
  // The node is exactly on a corner. Fit the plaque to the solid strip
  // between the return and the first window facing Free School Lane.
  anchor({
    id: 'n11824397438',
    name: 'Stephen Perse MD',
    aliases: ['Stephen Perse', 'Dr Stephen Perse', 'Stephen Perse plaque', 'Perse plaque'],
    address: 'Free School Lane · Old Physical Chemistry',
    pos: [115.2, 146.6],
    view: [118.636, 144.717],
    yaw: -1.169,
    y: 2.35,
  }),
]

// The memorial node lies deep inside a solid college range in the model.
// Give visitors the exterior path and describe its limitation on the map.
export const crippsApproach = anchor({
  id: 'n924039023',
  name: 'Cripps · exterior approach',
  aliases: ['Cripps', 'Cripps memorial', 'Cripps Court'],
  address: 'Queens’ College · Memorial not visible',
  pos: [-230.11, 268.76],
  view: [-230.21, 263.46],
  yaw: 0.019,
  y: 2.7,
})

function pedestal(id: string, r: number, h: number) {
  const { view, pos } = landmarkSites.find((site) => site.id === id)!
  return { pos: view, approach: pos, r, h }
}
export const landmarkObstacles = [pedestal('n1498617952', 0.75, 3.4), pedestal('n2384369088', 1.08, 4.7)]
