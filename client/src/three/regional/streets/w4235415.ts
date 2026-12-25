import type { StreetStudy } from '../streetStudies'

// Drosier Road: numbers 3 to 8, a terrace of six houses of 1960 by Eric Lyons and Partners for Span,
// and a brick store behind the villas of Gonville Place.
//
// Seen: Cambridge 2000, P11918360e (November 2007): buff brick end walls, dark hung tiles, white bands
// of windows, white boards at the roof, short stacks and picket fences. The date and the architects are
// in the New Town and Glisson Road Conservation Area Appraisal (2012).
// Measured: roof heights, from the Environment Agency 1 m height survey flown on 11 December 2019.
// Estimates: garden fronts, door colours and the store.
export default {
  homes: [
    {
      type: 'flatFront',
      thrift: true,
      outrigger: false,
      eaves: 5.2,
      ridge: 6.4,
      wall: 'gault:#b39f78',
      upper: 'tile:#4c3d36',
      sides: 'gault:#b39f78',
      split: 2.55,
      cover: 'concrete:#57504a',
      crest: '#57504a',
      overhang: 0.25,
      trim: '#efeee8',
      gutter: '#efeee8',
      frame: '#f1f0ea',
      sill: '#efeee8',
      lintel: 'board:#efeee8',
      arch: 'flat',
      glazing: 'plain',
      heads: [2.35, 4.75],
      tall: [1.75, 1.2],
      door: 1,
      doorStyle: 'half',
      porch: 'none',
      lower: [[0.62, 2.5, 3]],
      upperWindows: [[0.5, 2.5, 3]],
      stack: 'far',
      stackWall: 'brick:#7a5847',
      stackHigh: 0.8,
      pots: 1,
      garden: 'picket',
      divider: 'hedge',
      plot: 2.6,
      paving: 'concrete',
      homes: [
        [
          'w171234471',
          'LLLLLL',
          {
            edge: 0,
            each: {
              0: { paint: '#2f4a6b' },
              1: { paint: '#e4e2da' },
              2: { paint: '#6a2f2c' },
              3: { paint: '#33453f' },
              4: { paint: '#e4e2da' },
              5: { paint: '#26282a' },
            },
          },
        ],
      ],
    },
    {
      type: 'shed',
      wall: 'gault:#a2946f',
      cover: 'slate:#66686c',
      trim: '#4a4238',
      gutter: '#2f3132',
      eaves: 2.9,
      ridge: 3.9,
      doorStyle: 'plank',
      paint: '#4a5a50',
      homes: [['w137148784', 'L', { edge: 0 }]],
    },
  ],
} satisfies StreetStudy
