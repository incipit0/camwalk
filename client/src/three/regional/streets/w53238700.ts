import type { StreetStudy } from '../streetStudies'

// Albert Street: Nos. 1 to 11 on the east side and the garage across the street.
// The low house behind the villas is painted by places/chestertonWest.ts.
//
// The street was laid out soon after the enclosure of 1840. The conservation
// area appraisal of 2012 describes two-storey gault houses with slate roofs,
// sashes of six or two panes, round fanlights or blank arches over the doors
// and boot scrapers. White heads and several painted fronts are on
// https://www.geograph.org.uk/photo/6057649 (February 2019).
//
// Measured: eaves and ridges, the two higher houses at the north end and the step
// at No. 3, from the Environment Agency 1 m height survey flown on
// 11 December 2019.
// Estimates: party lines, which house is painted in which colour and the garage
// door.
export default {
  homes: [
    {
      type: 'roundDoorRow',
      edge: [19, 3],
      depth: 7.1,
      eaves: 5.3,
      ridge: 6.9,
      wall: 'gault:#8f8069',
      lintel: 'render:#e9e6dc',
      sill: '#e9e6dc',
      arch: 'flat',
      heads: [2.4, 4.8],
      tall: [1.55, 1.45],
      panes: [2, 1],
      scraper: true,
      garden: 'paved',
      rear: [4.6, 5.2, 'gable'],
      homes: [
        [
          'w166456162',
          'RLRLRLRLRRL',
          {
            at: [4.8, 9.6, 14.8, 20, 25.2, 30.4, 35.6, 40.8, 44.9, 49.5],
            each: {
              0: { eaves: 6.4, ridge: 8.4, depth: 8, heads: [2.7, 5.6], paint: '#33453a' },
              1: { eaves: 6.4, ridge: 8.4, depth: 8, heads: [2.7, 5.6], paint: '#26313d' },
              2: { coat: 'painted:#ece8dc', paint: '#7d2c2b' },
              3: { panes: [3, 2], paint: '#e9e7de' },
              4: { coat: 'painted:#ece8dc', paint: '#2b3f63' },
              5: { paint: '#26313d' },
              6: { coat: 'painted:#d9d6cd', paint: '#33453a' },
              7: { panes: [3, 2], paint: '#7d2c2b' },
              8: { coat: 'painted:#ece8dc', paint: '#26313d' },
              9: { paint: '#e9e7de' },
              10: { panes: [3, 2], paint: '#2b3f63' },
            },
          },
        ],
      ],
    },
    {
      type: 'garage',
      edge: 3,
      eaves: 2.85,
      ridge: 2.85,
      side: false,
      wall: 'gault:#8f8069',
      homes: [['w166456177', 'C']],
    },
  ],
} satisfies StreetStudy
