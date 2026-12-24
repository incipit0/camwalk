import type { StreetStudy } from '../streetStudies'

// Sidgwick Avenue. Illustrative parking along one kerb, clear of
// the driveways and the trees in the grass verge.
// https://www.classics.cam.ac.uk/museum/visit-us/access
// https://www.geograph.org.uk/photo/5011540
export default {
  // Plain, estimated glazing opposite Classics and along the returns.
  // Bespoke elevations and entrances remain separate site work.
  joinery: [
    'w628604790',
    'w138157371',
    'w26987098',
    'w137040689',
    'w26987102',
    'w26987100',
    'w160959057',
    'w26987090',
    'w137040688',
  ],
  parking: [
    [1, 25.7, -1.86, 4],
    [1, 31.55, -1.907, 3],
    [1, 47.3, -1.92, 0],
    [1, 64.81, -1.939, 6],
    [1, 70.55, -1.9, 2],
    [2, 15.81, -1.91, 1],
    [2, 33.17, -1.918, 4],
  ],
} satisfies StreetStudy
