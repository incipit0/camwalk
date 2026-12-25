import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { gardenWall, pave } from '../placeParts'
import { east, west, yard } from './plans/victoriaPark'

// Yard of the stonemasons off Victoria Road, where customers can park behind the
// building (https://hibbittmasonry.co.uk/contactus/, read in December 2026). No
// photograph was found: its surface, both walls and the line of the ground are
// estimates between the mapped buildings and the mapped service road.
const brick = coat('gault:#a3916d').tint
const place: Place = {
  *paint(k) {
    // Below the ribbon of the service road.
    pave(k, yard, -0.03, 'asphalt:#c6c1b7')
    yield
    gardenWall(k, west, 1.9, brick)
    yield
    gardenWall(k, east, 1.9, brick)
  },
}
export default place
