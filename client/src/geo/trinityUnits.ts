import { shop } from './shopApproach'

// Each of these doors shares a footprint with a different block camera.
// See docs/places/trinity-approaches.md for the elevations and photo dates.
export const trinityUnits = [
  // East side, north of the blue door between the gallery and Giles & Co.
  shop(
    'w1099847936',
    'n2379150444',
    'Cambridge Contemporary Art',
    '6 Trinity Street',
    [33.6, -205.2],
    [37.23, -204.83]
  ),
  // West side, from north to south. The fanlights at 36 and 37 are
  // immediately to the right of their shops’ display windows.
  shop('w1288738592', 'n4566835981', 'Aesop', '35 Trinity Street', [50.4, -272.4], [46.02, -271.85]),
  shop(
    'w1288738592',
    'n2379150439',
    'Up & Running',
    '36 Trinity Street',
    [50.4, -270],
    [45.55, -269.96],
    'Up and Running'
  ),
  shop('w1288738592', 'n2379150453', 'Rohan', '37 Trinity Street', [49.2, -265.2], [44.32, -265.01]),
]
