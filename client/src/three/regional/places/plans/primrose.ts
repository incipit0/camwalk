import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

/** Fence of the gardens behind Victoria Road, along Kidman's Yard. */
export const fence: Vec2[] = [
  [232.8, -1227.4],
  [233, -1236],
  [233.7, -1244],
  [234.9, -1254.5],
  [234.5, -1257.7],
]
/** Wall on the south side of the yard, out to Primrose Street. */
export const wall: Vec2[] = [
  [234.5, -1257.8],
  [226, -1259.8],
  [214.4, -1262.2],
]

// Trees before the flats of Primrose Street and behind the lodge, and the two yards
// between that street and Green's Road.
//
// Places, heights and crowns of the trees are read off the Environment Agency 1 m
// height survey flown on 11 December 2019, which shows only twigs in that month, so
// crowns are rough. The survey lies 2 m east of the map here and the trees are moved
// back. Two trees in front of the site were protected when its flats were planned, a
// lime and a pagoda tree: report C/04/0021, March 2004. The tall one is taken for the lime.
// https://democracy.cambridge.gov.uk/Data/Planning/20040303/Agenda/C040021FP%2030%20Primrose%20Street.pdf
export default {
  bounds: [214, -1270, 275, -1227],
  trees: [
    [233.2, -1347.6, 13.8, 7.5, 'Tilia'],
    [229.6, -1318.2, 5.7, 4],
    [226.4, -1311.4, 4.2, 3.6],
    [258.6, -1326, 9.8, 5],
  ],
  walls: [
    ['fence', fence, 0.1, 1.8],
    ['wall', wall, 0.24, 1.9],
  ],
} satisfies PlacePlan
