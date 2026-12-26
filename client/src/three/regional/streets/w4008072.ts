import type { StreetStudy } from '../streetStudies'

// Church Street at the rec entrance. May 2022 appraisal §§4.4.26–27
// identifies the 2014 infill group, the low WC and the narrow roof-lit
// house between the entrance and Manor Cottages. All stay off search.
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf#page=20
// The older appraisal, p.63, describes the cottage porches, arched
// openings, red dressings and central chimney.
// https://files.cambridge.gov.uk/public/ldf/coredocs/RD-NE/RD-NE-150/CHESTERTON%20CAA.pdf#page=63
// No.10 has a brick shell, zinc roof and parking behind the brick wall.
// https://media.onthemarket.com/properties/3616461/465294928/document-0.pdf
// Only its height is measured (EA 2022 regional composite). The neighbouring
// heights, tile colour, precise skylight pattern and walls are estimates.
export default {
  homes: [
    {
      type: 'newGabled',
      road: 'w4008080',
      edge: 1,
      eaves: 7.9,
      ridge: 10.7,
      floors: 3,
      wall: 'brick:#a6745b',
      cover: 'zinc:#727d81',
      ridges: 'across',
      gutter: '#515e63',
      doorStyle: 'tall',
      paint: '#654a34',
      garden: 'wall',
      gardenWall: 'brick:#99634a',
      footway: 4.92,
      crossing: 4.64,
      paving: 'flags',
      drive: 'front',
      flank: 'hedge',
      loft: [],
      upperWindows: [
        [0.235, 1.19, 2],
        [0.68, 2.45, 3, 5.04, 2.13],
      ],
      juliet: 'glass',
      homes: [['w410591995', 'L']],
    },
    {
      type: 'redArchRow',
      road: 'w4008080',
      edge: 1,
      eaves: 5.6,
      ridge: 7.3,
      depth: 10.3,
      wall: 'gault:#b8ab8f',
      cover: 'slate:#646971',
      stack: 'far',
      stackBand: 'brick:#915843',
      stackHigh: 1.27,
      porch: 'gable',
      doorStyle: 'panel',
      hood: 'slate:#646971',
      panes: [3, 1],
      garden: 'wall',
      gardenWall: 'gault:#ad9874',
      footway: 4.92,
      // The outer flag line falls away from this half of Manor Cottages.
      crossing: 4.29,
      paving: 'flags',
      upperWindows: [
        [0.17, 0.79, 1],
        [0.69, 1.12, 1],
      ],
      lower: [[0.69, 1.18, 1]],
      outrigger: false,
      homes: [['w878027581', 'R', { paint: '#374748' }]],
    },
  ],
  blocks: [
    // No.11a. The boundary itself is the house, no outward windows.
    [
      'w131300444',
      'store',
      {
        front: 1,
        eaves: 2.72,
        ridge: 3.24,
        roof: 'gable',
        ridges: 'across',
        wall: 'gault:#b19a73',
        cover: 'zinc:#777b7c',
        roofLights: 3.65,
        overhang: 0.06,
        walls: { 1: ['.d.'] },
        door: '#625040',
        trim: '#646a69',
        bands: [[2.58, 0.14, 'brick:#9e6954']],
      },
    ],
    [
      'w131300447',
      'store',
      {
        front: 0,
        eaves: 2.58,
        ridge: 3.73,
        roof: 'hip',
        wall: 'brick:#b18366',
        cover: 'concrete:#80574a',
        door: '#364743',
        gutter: '#494844',
        walls: { 0: ['dsdsd'], 1: ['s.'], 3: ['L.'] },
        sizes: { s: [0.77, 0.47, 1] },
      },
    ],
  ],
} satisfies StreetStudy
