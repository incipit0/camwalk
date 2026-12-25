import type { StreetLife } from '../districtRoster'

// Magdalene Street. The footways are narrow, so each stretch has one line of
// people between the bollards and the fronts. Leave the doors, the carriageway
// beside No. 25 and the college gate clear.
// Busy with walkers on 18 June 2016: https://www.geograph.org.uk/photo/5223151
export default {
  walks: [
    [1, -3.96, 12.4, 24.2, 0.31, 1.02, 1],
    [1, -3.98, 31.8, 61.4, 1.27, 1.14, 1],
    [1, 3.7, 30.2, 46.6, 0.74, 1.16, 1],
    [2, 3.86, 2.4, 32.8, 0.52, 1.2, 1],
    [2, -3.84, 31.5, 3.6, 1.61, 1.09, 1],
  ],
  stops: [[1, -4.1, 26.6, 'shop', -86]],
} satisfies StreetLife
