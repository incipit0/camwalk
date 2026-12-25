import { canopy } from '../churchillCollegeCovers'
import type { Place } from '../placePainters'
import { link } from './plans/churchillCollegeSouth'

// Covered way between East Court and South Court, Churchill College, Cambridge. Its line
// comes from OpenStreetMap, and its form from those beside the central buildings: see
// churchillCollegeCovers.ts. No photograph shows this one, so it is an estimate.
export default {
  paint: (k) => canopy(k, link),
} satisfies Place
