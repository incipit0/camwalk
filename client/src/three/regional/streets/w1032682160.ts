import { doors, red } from '../canterburyParts'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Huntingdon Road, south-west side from the bend at Storey's Way to the
// far corner of All Souls Lane. The four headings below follow the plot
// sequence in the council's 8 April 2008 appraisal (pp. 16–19, appendix 2).
// https://www.cambridge.gov.uk/media/5789/storeys-way-conservation-area-appraisal.pdf
// Also the 2009 Huntingdon Road study pp. 17–18 on the Tudor Revival house.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-180/HUNTINGDON%20SAS.pdf
// Outlines and street addresses from OSM. EA height ranges where available.
// Estimated: the arrangement of the bays and drives, colours, unmeasured
// heights and later additions. No business name on the large corner plot.

// Cross the narrow verge to the mapped footways on the south-west side.
// West of All Souls Lane the gate is a little farther from the path.
const gardens: HomeChange = {
  crossing: 5.75,
  garden: 'hedge',
  drive: 'side',
  paving: 'gravel',
  gardenWall: red,
  piers: 'cap',
  gutter: '#393a34',
  frame: '#e4e2d6',
  glazing: 'top',
  panes: [2, 2],
  doorStyle: 'stained',
  cover: 'plain:#894b35',
  crest: '#974834',
  plinth: red,
  stackHead: 'corbel',
  stackWall: 'brick:#884835',
  stack: 'both',
  stackHigh: 1.48,
  pots: 4,
  flatBacks: true,
  bay: false,
}

export default {
  homes: [
    // Smaller frontage where the open plots begin. Both slopes cropped
    // around the chimneys, with one small projecting gable.
    {
      type: 'detached',
      ...gardens,
      road: 'w1032682157',
      edge: 1,
      eaves: 5.7,
      ridge: 7.8,
      depth: 9.6,
      stackIn: 3.6,
      roof: 'half',
      wall: 'brick:#915336',
      upper: 'dash:#d4cabc',
      split: 3,
      porch: 'lean',
      paint: doors[1],
      bay: {
        shape: 'square',
        at: 0.73,
        wide: 3.8,
        storeys: 1,
        lights: 4,
        top: 'hip',
        out: 0.64,
        base: 'brick:#915336',
      },
      gables: [{ at: 0.73, wide: 4.6, wall: 'dash:#d9cebb', timber: '#4c3b2e' }],
      lower: [[0.23, 2.62, 4]],
      upperWindows: [
        [0.23, 2.42, 4],
        [0.5, 1.3, 2],
        [0.73, 2.3, 3],
      ],
      homes: [['w158291026', 'C']],
    },
    // No. 139. The main ridge is perpendicular to Huntingdon Road. Carry a
    // lower timbered gable over the broad projection in the front outline.
    {
      type: 'detached',
      ...gardens,
      road: 'w1032682156',
      edge: [3, 7],
      roof: 'half',
      ridges: 'across',
      depth: 24.65,
      eaves: 6.2,
      ridge: 10.4,
      wall: 'brick:#824b36',
      upper: 'dash:#d9d0ba',
      split: 3.35,
      gutter: '#312d25',
      cover: 'plain:#694638',
      frame: '#594331',
      paint: '#544032',
      door: 2.35,
      porch: 'recess',
      stackIn: 4.8,
      stackLong: 1.52,
      stackHigh: 1.88,
      pots: 6,
      front: {
        eaves: 6.15,
        ridge: 9.45,
        roof: 'gable',
        timber: '#493729',
        wall: 'dash:#d6c9b2',
        walls: {
          front: {
            lower: [
              [0.26, 2.32, 4],
              [0.74, 2.32, 4],
            ],
            upper: [
              [0.26, 2.14, 4],
              [0.74, 2.14, 4],
            ],
            gable: [[0.5, 1.65, 3]],
          },
        },
      },
      side: { eaves: 5.9, ridge: 7.58, roof: 'hip', wall: 'brick:#824b36' },
      lower: [[0.86, 1.7, 3]],
      upperWindows: [
        [0.12, 1.82, 3],
        [0.86, 1.7, 3],
      ],
      walls: {
        right: {
          lower: [
            [0.12, 2.75, 4],
            [0.31, 1.96, 3],
            [0.46, 1.55, 2],
            [0.65, 2.65, 4],
            [0.87, 2.2, 3],
          ],
          upper: [
            [0.12, 2.45, 4],
            [0.31, 1.96, 3],
            [0.46, 1.55, 2],
            [0.65, 2.65, 4],
            [0.87, 2.2, 3],
          ],
        },
      },
      homes: [['w158291287', 'L']],
    },
    // No. 141. Roughcast, red tiles, a hip and gable and oversailing
    // chimney courses. The return stands back on the Storey's Way side.
    {
      type: 'detached',
      ...gardens,
      road: 'w1032682155',
      edge: 3,
      roof: 'hip',
      depth: 15.76,
      eaves: 5.8,
      ridge: 9.2,
      stackIn: 4.68,
      wall: 'dash:#e3dac7',
      stackHigh: 1.95,
      stackLong: 1.35,
      porch: 'recess',
      paint: '#664532',
      door: 3.42,
      gables: [{ at: 0.68, wide: 6.1, window: [1.45, 3], top: 8.88 }],
      glazing: 'bars',
      panes: [2, 3],
      side: { eaves: 5.55, ridge: 8.6, roof: 'gable', wall: 'dash:#e3dac7' },
      lower: [
        [0.09, 1.3, 2],
        [0.51, 2.1, 3],
        [0.82, 2.86, 4],
      ],
      upperWindows: [
        [0.16, 2.12, 3],
        [0.49, 2.03, 3],
        [0.82, 2.7, 4],
      ],
      homes: [['w158291698', 'L']],
    },
    // Nos. 143 & 145. The OSM rectangle reads as one building. Mirror
    // the two low lead-covered bays about a central pair of garage doors.
    // The roof is continuous here as the height of the link isn't known.
    {
      type: 'detached',
      ...gardens,
      edge: 1,
      depth: 11.43,
      eaves: 5.3,
      ridge: 8.5,
      roof: 'half',
      wall: 'dash:#d0c5ad',
      porch: 'recess',
      drive: 'front',
      stackIn: 3.3,
      stackLong: 1.18,
      stackHigh: 1.48,
      door: 5.04,
      heads: [2.31, 4.86],
      bay: {
        shape: 'canted',
        at: 0.68,
        wide: 3.94,
        out: 0.97,
        storeys: 1,
        top: 'flat',
        base: 'dash:#d0c5ad',
        lights: 3,
      },
      lower: [
        [0.13, 2.55],
        [0.92, 1.18, 2],
      ],
      upperWindows: [
        [0.35, 1.57, 2],
        [0.68, 2.49, 4],
        [0.92, 1.05, 2],
      ],
      homes: [['w158291342', 'RL', { each: { 0: { paint: doors[3] }, 1: { paint: doors[1] } } }]],
    },
    // West of the lane. Treat the short mapped rear spur as a service wing.
    {
      type: 'detached',
      ...gardens,
      road: 'w1032682153',
      crossing: 5.64,
      edge: 3,
      depth: 8.65,
      eaves: 5.65,
      ridge: 8.5,
      roof: 'hip',
      stackIn: 4.76,
      wall: 'brick:#884e3d',
      upper: 'render:#e0d7c6',
      split: 2.97,
      porch: 'gable',
      paint: doors[2],
      cover: 'plain:#6b4434',
      lower: [
        [0.1, 2.1, 3],
        [0.3, 2.57, 4],
        [0.7, 2.57, 4],
        [0.9, 2.1, 3],
      ],
      upperWindows: [
        [0.1, 1.83, 3],
        [0.3, 2.47, 4],
        [0.5, 1.22, 2],
        [0.7, 2.47, 4],
        [0.9, 1.83, 3],
      ],
      rear: [2.55, 3.68, 'hip'],
      homes: [['w161655183', 'C']],
    },
  ],
} satisfies StreetStudy
