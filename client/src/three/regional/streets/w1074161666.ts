import type { StreetStudy } from '../streetStudies'

// Histon Road at the junction with Victoria Road: Cranwell Court with its garages
// on the west side, Prince Henry Court and two houses on the east side.
//
// Castle and Victoria Road Conservation Area Appraisal, June 2012, page 30: blocks
// of little charm on the west side, and Prince Henry Court, bulky and shabby,
// which turns the corner poorly.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// The report on 11/0876/FUL of 19 October 2011 gives Cranwell Court a pitched
// roof with its ridge just below the 9.35 m parapet of the student housing beside
// it, and a modest upright rhythm. A listing dates it between 1976 and 1982.
// https://democracy.cambridge.gov.uk/documents/s6319/110876FUL%20Service%20Station%20Histon%20Rd.pdf
//
// Measured: eaves and ridges, Environment Agency 1 m height survey of 11 December
// 2019. It has none for Cranwell Court and the garages. No photograph of any of
// these was found: windows, doors, colours and the shape of the roofs over Prince
// Henry Court are estimates.
export default {
  homes: [
    {
      type: 'plainRow',
      wall: 'gault:#a59572',
      stackWall: 'gault:#a59572',
      depth: 7.8,
      outrigger: false,
      homes: [
        [
          'w839598276',
          'L',
          {
            edge: 2,
            eaves: 5.3,
            ridge: 7.4,
            coat: 'painted:#e4ded0',
            paint: '#33413c',
            rear: [
              [3.8, [4.6, 6, 'shed']],
              [5, 2.6],
            ],
          },
        ],
        [
          'w136313987',
          'R',
          {
            edge: 4,
            eaves: 5.4,
            ridge: 7.4,
            paint: '#7a2f2b',
            stack: 'none',
            depth: 6.3,
            rear: [4.7, 5.9, 'gable'],
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w136178529',
      'councilFlats',
      {
        front: 0,
        eaves: 7.7,
        ridge: 9.2,
        wall: 'gault:#b99f70',
        cover: 'concrete:#5a4a41',
        roof: 'hip',
        walls: {
          0: ['WsWWsWWsW', 'WsWWsWWsW', 'WDWWDWWDW'],
          2: ['WWsWWsWW', 'WWsWWsWW', 'WWsWWsWW'],
          1: ['w..w', 'w..w', 'w..w'],
          3: ['w..w', 'w..w', 'w..w'],
        },
        sizes: { W: [1.8, 1.25, 2], D: [1.7, 2.3, 2] },
      },
    ],
    [
      'w136313991',
      'councilFlats',
      {
        front: 11,
        eaves: 7.6,
        ridge: 10,
        wall: 'gault:#b99f70',
        cover: 'concrete:#5a4a41',
        lintel: 'brick:#97543f',
        bands: [
          [2.55, 0.15, 'brick:#97543f'],
          [5.1, 0.15, 'brick:#97543f'],
        ],
        bars: [
          { edge: 11, deep: 8.4, more: [0, 5] },
          { edge: 8, deep: 8, more: [3, 4] },
        ],
        walls: {
          11: ['WwWwW', 'WwWwW', 'WwDwW'],
          0: ['WW', 'WW', 'WW'],
          6: ['WW', 'WW', 'WW'],
          9: ['w.W', 'w.W', 'wDW'],
          8: ['w.w', 'w.w', 'w.w'],
        },
        sizes: { W: [1.7, 1.25, 2], w: [0.95, 1.25, 1] },
        frame: '#5a4a3e',
      },
    ],
    [
      'w216613071',
      'store',
      {
        front: 1,
        eaves: 2.4,
        wall: 'gault:#b99f70',
        walls: { 1: ['GGGGG'] },
        garageDoor: '#8d9a96',
      },
    ],
  ],
} satisfies StreetStudy
