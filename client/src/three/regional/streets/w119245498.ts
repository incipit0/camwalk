import type { StreetStudy } from '../streetStudies'

// The two older footprints beyond the eastern end of Ayrton Avenue. The
// approach is the separate drive from Huntingdon Road. The EA 2022 regional
// composite gives 6.2/9.9 m on the house. Roof ends, secondary ranges,
// window pattern and tones are estimates, informed by the district survey,
// not an attribution of a particular address or date of construction.
// https://www.cambridge.gov.uk/media/2944/suburbs-and-approaches-huntingdon-road.pdf
// (March 2009, §4.4). The narrow untagged outbuilding has a plain boarded
// yard elevation. Its use and roof height are unknown.
export default {
  homes: [
    {
      type: 'detached',
      edge: 5,
      depth: 11.25,
      eaves: 6.2,
      ridge: 9.9,
      roof: 'hip',
      cover: 'plain:#714e3f',
      wall: 'brick:#af8063',
      upper: 'render:#d8cbb4',
      side: { eaves: 5.65, ridge: 7.45, roof: 'hip', wall: 'brick:#a87c5e' },
      rear: { eaves: 4.6, ridge: 6.65, roof: 'gable', wall: 'brick:#ad7c61' },
      bay: false,
      stack: 'both',
      pots: 3,
      stackIn: 3.8,
      frame: '#eee6d7',
      paint: '#40524a',
      doorStyle: 'panel',
      porch: 'gable',
      heads: [2.54, 5.54],
      tall: [1.62, 1.5],
      glazing: 'top',
      lower: [
        [0.1, 2.3, 3],
        [0.27, 2.1, 3],
        [0.69, 2.42, 3],
        [0.88, 2.4, 3],
      ],
      upperWindows: [
        [0.1, 1.97, 3],
        [0.27, 1.96, 3],
        [0.48, 1.4, 2],
        [0.69, 2.12, 3],
        [0.88, 2.15, 3],
      ],
      garden: 'open',
      drive: 'full',
      plot: 5.45,
      paving: 'gravel',
      flatBacks: true,
      homes: [['w171776658', 'C']],
    },
  ],
  blocks: [
    [
      'w171776627',
      'store',
      {
        front: 2,
        floors: 1,
        eaves: 2.65,
        ridge: 3.43,
        roof: 'gable',
        ridges: 'across',
        parapet: 0,
        overhang: 0.13,
        wall: 'plank:#7f7057',
        cover: 'concrete:#605951',
        trim: '#564e42',
        door: '#6a624f',
        garageDoor: '#635843',
        walls: { 0: ['.'], 1: ['.ss.'], 2: ['L'], 3: ['.sL.'] },
      },
    ],
  ],
} satisfies StreetStudy
