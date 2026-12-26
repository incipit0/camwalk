import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The three sides of Darwin Green Plaza and the low mews behind it.
// Local Centre report (18 May 2016) §§2.3–6, 8.7 and 8.22–27. The 4.5,
// 5.1 and 7.1 m EA samples catch construction. Heights here follow the
// planning sections, the OSM floor counts and the completed elevations.
// https://democracy.cambridge.gov.uk/documents/s34066/DG1%20LC%20Final%20JDCC%20report%20May%202016.pdf
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf#page=12
// https://www.andrewhatfield.co.uk/blog/darwin-green-cambridge-for-david-wilson-homes
// https://www.geograph.org.uk/photo/7850229
// Bay counts, terrace depths, rear doors, plant and brick mixes estimated.
// The community rooms have a separate entrance detail. Keep the future
// library, health and shop glazing anonymous pending confirmed occupation.
// https://dgra.cam/blog/2026-11-09-planning-meeting/
const plaza: BlockOptions = {
  front: 3,
  wall: 'gault:#d6c4a3',
  base: 'brick:#7f6256',
  trim: '#827a70',
  frame: '#454b4e',
  panel: 'zinc:#655e58',
  slab: '#545955',
  rail: '#44877f',
  balcony: [1.42],
  eaves: 13.35,
  parapet: 0.51,
  ground: 4,
  head: 2.42,
  bands: [[3.92, 0.2, 'render:#cdc7b9']],
  sizes: { F: [1.32, 2.28, 1], w: [1.31, 1.71, 2], B: [2.15, 2.28, 3], D: [1.96, 2.65, 2] },
  paths: false,
}
const mews: BlockOptions = {
  floors: 2,
  eaves: 6.15,
  parapet: 0.38,
  wall: 'gault:#cab69a',
  base: 'gault:#bca688',
  frame: '#494e50',
  garageDoor: '#625e5b',
  door: '#486663',
  canopy: 'none',
  panel: 'zinc:#585c5c',
  head: 2.32,
  paths: false,
  bands: [[2.99, 0.12, 'render:#c4b7a5']],
}
export default {
  blocks: [
    // Evolution Court. Three wide glazed units on each side of the through
    // path, residential stairs on the returns and service doors at the back.
    [
      'w1072031845',
      'cityFlats',
      {
        ...plaza,
        walls: {
          0: ['FwB', 'DXX'],
          1: ['nPwFwggwFPwwgn', 'wLwwLDDwLLwwDL'],
          2: ['BFw', 'XXD'],
          3: ['BFwFFBwBFwFFwB', 'XXDXXXXDXXXDXX'],
        },
        plant: [
          [13, 6, 3.5, 2.6, 1.05],
          [36, 5.7, 3, 2.35, 1.15],
        ],
      },
    ],
    [
      'w1072031846',
      'cityFlats',
      {
        ...plaza,
        wall: 'gault:#d1bda0',
        walls: {
          0: ['wFB', 'DXX'],
          1: ['nwPwgFwFwgPwn', 'wLLwDwLLwDwLw'],
          2: ['BFw', 'XXD'],
          3: ['BFwFwBFwFwFwB', 'XDXXXXDXXXXDX'],
        },
        plant: [
          [9, 5, 3.3, 2.56, 1.1],
          [31, 5, 3.24, 2.5, 1.12],
        ],
      },
    ],
    // A quiet elevation towards the planted walk. Projecting balconies
    // face into the yard here, and towards Central Park on the other wing.
    [
      'w1072031847',
      'cityFlats',
      {
        ...plaza,
        front: 2,
        ground: 3.18,
        eaves: 12.68,
        base: 'gault:#baa386',
        bands: [],
        walls: {
          0: ['BFwwgFwB', 'FFwwDFwF'],
          1: ['FwF', 'FwD'],
          2: ['wJwFPwJw', 'wFwFPwFw'],
          3: ['nwn', 'nDn'],
        },
      },
    ],
    [
      'w1087779499',
      'cityFlats',
      {
        ...plaza,
        front: 0,
        ground: 3.18,
        eaves: 12.68,
        base: 'gault:#bea586',
        bands: [],
        walls: { 0: ['BFBBFB', 'FFDDFF'], 1: ['wJF', 'wFF'], 2: ['PwwgwwP', 'PwwDwwP'], 3: ['Fgn', 'FDn'] },
        widths: { 0: [1.24, 0.77, 1.24, 1.24, 0.77, 1.24] },
        balcony: [1.45, true],
      },
    ],
    // North Lane on the consent, now Balfour Lane. Open parking between
    // domestic doors. The three short footways under the two wings link
    // the court to the yards (w1213801106, w1213801116, w1213801111).
    [
      'w1145450122',
      'cityFlats',
      {
        ...mews,
        front: 1,
        walls: {
          0: ['FwJFwwJwF', 'FwdTwwdwF'],
          1: ['PwwFwPw', 'dUUTdUU'],
          2: ['Fw', 'wL'],
          3: ['swsws', 'LLwLw'],
          4: ['wwPwww', 'wLwwLw'],
          5: ['n'],
        },
        widths: { 1: [2.9, 2.9, 2.9, 2.85, 3.2, 4.2, 4.15] },
        sizes: { T: [2.25, 2.54, 0] },
      },
    ],
    [
      'w1145450123',
      'cityFlats',
      {
        ...mews,
        front: 3,
        wall: 'gault:#cabb9f',
        walls: {
          0: ['wwPwww', 'wLwwLw'],
          1: ['wswsw', 'wLLwL'],
          2: ['wF', 'Lw'],
          3: ['wPwFwwP', 'UUdwUUd'],
          4: ['FwJwwFJwF', 'FwdwwTdwF'],
          5: ['n'],
        },
        widths: { 4: [2.82, 2.82, 2.82, 2.82, 2.82, 2.9, 3.4, 3.4, 3.4] },
        sizes: { T: [2.25, 2.54, 0] },
      },
    ],
    // Wren House. A glazed plinth and concrete bands with coloured piers
    // between deep openings on the two public sides.
    [
      'w860344382',
      'cityFlats',
      {
        ...plaza,
        front: 4,
        eaves: 14.82,
        parapet: 0.68,
        ground: 4.56,
        base: 'render:#bcb7aa',
        wall: 'gault:#d5ba8a',
        rail: '#545d60',
        piers: 0.085,
        finishes: { a: 'brick:#ac7352', b: 'gault:#d8b476', c: 'brick:#9d836e', d: 'gault:#d5c7a8' },
        bands: [
          [4.48, 0.22, 'render:#d3d0c6'],
          [7.8, 0.2, 'render:#d3d0c6'],
          [11.12, 0.2, 'render:#d3d0c6'],
          [14.53, 0.23, 'render:#d3d0c6'],
        ],
        walls: {
          0: ['Fwgn', 'wLDw'],
          1: ['PFwRwwF', 'wwwFwwL'],
          2: ['FwRwwgF', 'FwwwwDL'],
          3: ['FRwFRwFRF', 'XXTXXXXDX'],
          4: ['RFwRFwRwFR', 'XXXXDXXTXX'],
          5: ['wFw', 'DXX'],
        },
        // A walk under the park side and a drive through from Patagonia.
        widths: {
          3: [3.72, 3.72, 3.28, 3.05, 3.05, 3.05, 3.05, 3.05, 3.05],
          4: [3.31, 3.31, 3.31, 3.31, 3.31, 3.31, 3.31, 4.2, 2.41, 2.41],
        },
        sizes: { ...plaza.sizes, T: [3.68, 3.25, 0] },
        clad: {
          3: ['acdbdcbad', 'bcdabadcb', 'dcbadcbac', '.........'],
          4: ['acbdbacbad', 'cdabacdbac', 'badcbacdba', '..........'],
        },
        plant: [
          [9, 12, 4.3, 3.1, 1.12],
          [15.9, 21, 3.5, 4.2, 1.27],
        ],
      },
    ],
    // Community Rooms, 50 Galton Road. The brick grid around the lower
    // two floors and the stainless entrance are in blocks/w860344383.
    [
      'w860344383',
      'cityFlats',
      {
        ...plaza,
        front: 5,
        eaves: 14.82,
        ground: 4.16,
        parapet: 0.68,
        wall: 'gault:#d2bd9d',
        base: 'gault:#bda386',
        rail: '#485755',
        canopy: 'none',
        bands: [[7.53, 0.25, 'gault:#aa876c']],
        walls: {
          0: ['sw', 'Lw'],
          1: ['PwwgwwP', 'LwwDLwL'],
          2: ['ws', 'wL'],
          3: ['Pgn', 'wDL'],
          4: ['wRFFwRw', 'wXXwwXX', 'wXXwDXX', 'DXXwwXX'],
          5: ['RFwwRFFRwwFR', 'RFwwRFFRwwFR', 'XXXXXXXXXXXX', 'XXDXXXXXXDXX'],
          6: ['FwRwwRF', 'XXwwXXX', 'XXwwXXD', 'XXwDXXX'],
          7: ['wgP', 'LDw'],
        },
        plant: [
          [7, 10, 3.5, 4.3, 1.3],
          [24, 8.3, 6.1, 3.8, 1.1],
          [33, 9.2, 3.7, 4.4, 1.1],
        ],
      },
    ],
    // The longer school-side return steps down from Galton Road. Continue
    // the stair bays into the parking court rather than mirroring the front.
    [
      'w860344384',
      'cityFlats',
      {
        ...plaza,
        front: 6,
        eaves: 12.33,
        ground: 3.03,
        parapet: 0.51,
        wall: 'gault:#ceb894',
        base: 'brick:#a07f67',
        rail: '#495354',
        bands: [[3.02, 0.15, 'gault:#b19679']],
        bars: [
          { edge: 6, deep: 8.38 },
          { edge: 7, deep: 6.85, eaves: 9.27 },
          { edge: 0, deep: 8.27, eaves: 9.27 },
        ],
        walls: {
          0: ['JwF', 'DwF'],
          1: ['Fw', 'Fw'],
          2: ['.'],
          3: ['PwwgPFww', 'LwwDwLww'],
          4: ['PwwgwwPwFwwgwwPwwgwwPw', 'LwwDLwPwwwwDLwLwwDwwLw'],
          5: ['FwJ', 'FwF'],
          6: ['BwFFgwwFBwFBgFFwBwwgFFwB', 'FwFFDwwFFwFFDTFwFwwDFFwF'],
          7: ['FwBwgwwFBwJwB', 'FwFwDwwFFwFwF'],
        },
        // The service way w1124890812 crosses to parking at u=43.4 m.
        widths: {
          6: [
            3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 3.18, 4.1, 2.89, 2.89, 2.89,
            2.89, 2.89, 2.89, 2.89, 2.89, 2.89, 2.89,
          ],
        },
        sizes: { ...plaza.sizes, T: [3.69, 2.76, 0] },
        solar: 14,
      },
    ],
  ],
} satisfies StreetStudy
