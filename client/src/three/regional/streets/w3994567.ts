import type { StreetStudy } from '../streetStudies'

// The two smaller blocks of Grasmere Gardens. The crescent between them is in
// places/carlyle.ts and has the sources.
//
// The conservation area appraisal of June 2012 dates the flats on Victoria Road
// at the edge of Grasmere Gardens to 1977, the year in which Eric Lyons began the
// scheme. 18 to 22 Carlyle Road came down in 1975, so the block on their plot is
// taken for a part of it. Eaves and ridges come from the Environment Agency
// 1 m height survey flown on 11 December 2019. Brown brick, blue frames and
// brown tiles follow the garden front of the crescent. No photograph of these
// two was found: storeys, doors, balconies and windows are estimates.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// https://capturingcambridge.org/chesterton-2/carlyle-road/22-carlyle-road/
const scheme = {
  floors: 3,
  wall: 'brick:#8a6a58',
  cover: 'plain:#5f564e',
  frame: '#5674a6',
  door: '#5674a6',
  rail: '#b98a54',
  slab: '#8b8c88',
  trim: '#e9e8e1',
  gutter: '#2f3132',
} as const

export default {
  blocks: [
    [
      'w162154024',
      'councilFlats',
      {
        ...scheme,
        sizes: { W: [1.7, 1.15, 2], w: [1, 1.15, 1] },
        front: 1,
        eaves: 7.4,
        ridge: 11.4,
        roofLights: 3.4,
        walls: {
          1: ['wWwwWw', 'wWDwWw'],
          3: ['WBWWBW', 'WWWWWW'],
          0: ['.w.w.'],
          2: ['.w.w.'],
        },
        balcony: [1.3, true],
      },
    ],
    [
      'w136615539',
      'councilFlats',
      {
        ...scheme,
        sizes: { W: [1.7, 1.15, 2], w: [1, 1.15, 1] },
        front: 3,
        eaves: 7.6,
        ridge: 10.8,
        // The plot narrows towards the road.
        bars: [{ at: [-0.6, 9, -0.1, 17] }],
        roofLights: 3.4,
        walls: {
          0: ['wWwWw'],
          1: ['.w.w.'],
          2: ['wWwWw', 'wWDWw'],
          3: ['wW'],
        },
      },
    ],
  ],
} satisfies StreetStudy
