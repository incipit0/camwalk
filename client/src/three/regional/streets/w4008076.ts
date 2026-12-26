import type { StreetStudy } from '../streetStudies'

// St Andrew's House, off St Andrew's Road. The EA 2022 regional composite
// gives 12.3 m eaves and a 15.5 m maximum. Bidwells confirm three floors.
// https://www.bidwells.co.uk/globalassets/agency-pilot/cb4/part-ground-floor-st.-andrews-house--st-andrews-rd-chesterton-cambridge-cb4_6137/85446_mjv114n85008umga.pdf1.pdf
// The 2026 refurbishment illustrations show pale panels, a glazed atrium
// and a brick wing, with Radio House alongside. Completion, the precise
// return treatment, plant layout and louvre spacing remain unverified.
// https://s3-eu-west-1.amazonaws.com/agents-society-assets-files/5d98c6ffabfca2c950616f5b097dab1a-st-andrews-house-summary-pack-2.pdf
const pale = 'render:#d9d3c6',
  grilles = 'zinc:#8e9695'
export default {
  blocks: [
    [
      'w114402740',
      'studentRooms',
      {
        front: 11,
        floors: 3,
        eaves: 12.3,
        ridge: 12.3,
        parapet: 0.34,
        wall: pale,
        base: 'brick:#a77660',
        cover: 'felt:#737879',
        glazing: 'top',
        frame: '#414b51',
        trim: '#747b7e',
        sill: '#828989',
        head: 3.28,
        piers: 0.13,
        pitch: 3.7,
        usual: ['W'],
        sizes: { W: [2.6, 2.24, 3], F: [2.1, 2.75, 2] },
        bands: [
          [3.91, 0.31, grilles],
          [8.07, 0.31, grilles],
          [11.94, 0.34, grilles],
        ],
        // The entrance is in the court facing Radio House. The long wall
        // towards the river is continuous past the shallow returns.
        walls: {
          0: ['WWWWWgWWWWgWWWW'],
          1: ['WFWFWWFWFWW', 'WFWWWWFWFWW'],
          2: ['WPWW', 'WWLL'],
          3: ['WWWW', 'WWLW'],
          5: ['FF'],
          6: ['gg'],
          7: ['FF'],
          8: ['XXX', 'XDX'],
          10: ['WgWWF'],
          11: ['WWgFFWW'],
        },
        panel: grilles,
        canopy: 'slab',
        slab: '#969b99',
        plant: [
          [12.9, 24.8, 14.3, 19.6, 3.2],
          [-5.3, 44.8, 9.3, 7.3, 1.8],
          [15.7, 43.3, 9.9, 7.1, 2.1],
        ],
      },
    ],
  ],
} satisfies StreetStudy
