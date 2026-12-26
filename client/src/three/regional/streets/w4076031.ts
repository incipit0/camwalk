import type { StreetStudy } from '../streetStudies'

// St Luke's, French's Road. The school moved here in 1969, see p.2
// https://historyworks-media-01.s3.amazonaws.com/media/uploads/st_luke%27s_to_market_square_final.pdf
// https://luk.graceschools.org.uk/ (address checked 26 December 2026).
// The sports use of the Barn is recorded in the North Area papers
// https://democracy.cambridge.gov.uk/documents/s27362/Appendix%201%2015%2012%2014%20Final.pdf#page=16 (Dec 2014).
// Use the mapped access and EA 1 m regional eaves and ridges at 60b48e4c.
// One clear span above a brick base, a low group round the school court.
// Exact pitches, roof coverings, glazing, colours and entrance positions
// are estimates. No public arrival or route through the school grounds.

const brick = 'brick:#a06b50'
const joinery = '#e7e5d9'
const green = '#415752'
const greenMetal = 'zinc:#5b6966'

export default {
  blocks: [
    // South gable almost at the end of the lane. Clerestories start
    // well above the playing floor, uninterrupted at the lower level.
    // Extend the two short paths to the end and bend of w4076031.
    [
      'w100410144',
      'store',
      {
        front: 3,
        roof: 'gable',
        ridges: 'across',
        eaves: 7.2,
        ridge: 9.8,
        overhang: 0.32,
        wall: brick,
        cover: 'zinc:#6b7776',
        frame: joinery,
        trim: green,
        gutter: green,
        bands: [
          [3.3, 2.15, greenMetal],
          [5.45, 1.18, greenMetal],
          [6.63, 0.54, greenMetal],
          [3.15, 0.13, 'brick:#784939'],
        ],
        door: green,
        canopy: 'slab',
        slab: '#71827a',
        piers: 0.12,
        head: 6.62,
        sizes: { s: [2.65, 1.15, 4], D: [2.1, 2.42, 2] },
        walls: { 0: ['.ssssss.'], 1: ['.s.s.'], 2: ['.ssssss.'], 3: ['.sDs.'] },
        paths: [
          [
            [8.73, 0],
            [8.73, -3.4],
          ],
        ],
      },
    ],
    [
      'w31095754',
      'store',
      {
        front: 11,
        eaves: 3.1,
        ridge: 4.8,
        roof: 'hip',
        overhang: 0.42,
        wall: brick,
        cover: 'concrete:#625345',
        frame: joinery,
        trim: green,
        gutter: '#363a37',
        door: '#3a6257',
        glazing: 'top',
        canopy: 'slab',
        slab: '#56736e',
        head: 2.63,
        piers: 0.11,
        pitch: 3.3,
        usual: ['W'],
        sizes: { W: [2.54, 1.82, 4], w: [1.65, 1.82, 3], s: [1.75, 0.8, 3] },
        walls: {
          0: ['WsWWsWW'],
          1: ['WWwWwWW'],
          2: ['WWsW'],
          5: ['WWsWW'],
          7: ['WWW'],
          8: ['WWsWWW'],
          9: ['ns'],
          10: ['wWw'],
          11: ['XDXWs'],
          12: ['s'],
          15: ['WwWW'],
          16: ['Ws'],
          17: ['sw'],
          19: ['WWsWWsW'],
          21: ['sW'],
          23: ['WsW'],
          24: ['WWWsWW'],
        },
        paths: [
          [
            [3.91, 0],
            [3.91, -3.55],
          ],
        ],
      },
    ],
    // The small hooked outline behind the school gate has no secure
    // identification. The EA last returns (TL4055, P_10771, 11 Dec 2019)
    // rise to a 6.1 m ridge in the east part and a level 2.4 m in the west.
    // https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178
    [
      'w167062621',
      'store',
      {
        front: 1,
        floors: 2,
        eaves: 4.82,
        ridge: 6.15,
        roof: 'gable',
        ridges: 'along',
        bars: [
          { at: [-0.05, 8.76, -0.06, 9.58] },
          { at: [-4.8, 0.35, 5.04, 9.62], eaves: 2.4, ridge: 2.4, roof: 'flat', cover: 'felt:#545653' },
        ],
        wall: 'gault:#bcaa84',
        cover: 'plain:#5a4d44',
        overhang: 0.21,
        trim: joinery,
        frame: joinery,
        door: green,
        canopy: 'hood',
        glazing: 'top',
        head: 2.03,
        sizes: { w: [1.35, 1.14, 2], W: [1.93, 1.17, 3], n: [0.76, 1, 1] },
        walls: {
          0: ['n'],
          1: ['Wnw', 'Wdw'],
          2: ['wsw', 'Wsw'],
          3: ['wwn..', 'wwsns'],
          4: ['.', 's'],
          5: ['.', 'w'],
        },
      },
    ],
  ],
} satisfies StreetStudy
