import type { StreetStudy } from '../streetStudies'

// Randal Way, BDW1. Yellow-brick blocks, balcony stacks and pitched
// roofs behind the corner in the developer's March 2021 record, p 9.
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf#page=9
// EA 1 m composite (2022) gives a lower pitched L and a flat 12.3 m
// roof on Lewis. Openings, PV, stair positions and planting are estimates.
const buff = 'gault:#c5ac82'
const trim = '#393e42'
export default {
  footway: 1.95,
  posts: [
    [0, 1, 31, 'lamp'],
    [0, -1, 71, 'lamp'],
  ],
  verges: [
    [0, 1, 14.1, 19.3, 4.8],
    [0, 1, 62.7, 66.2, 4.6],
  ],
  blocks: [
    [
      'w860344379',
      'cityFlats',
      {
        front: 3,
        floors: 3,
        eaves: 9.6,
        ridge: 12.6,
        roof: 'gable',
        parapet: 0,
        overhang: 0.19,
        wall: buff,
        cover: 'slate:#62666b',
        base: 'brick:#a28262',
        rail: trim,
        balcony: [1.29],
        trim,
        frame: trim,
        walls: {
          0: ['wsw', 'wwT'],
          1: ['wwPwgPwww', 'wPwwDwwPw'],
          2: ['wBF', 'wFF'],
          3: ['FBwwJwgFwwBw', 'FFwwFwDFwwFw'],
          4: ['wJwBPw', 'wFwFDw'],
          5: ['sws'],
        },
        // Retain the drive w1193870103 to the parking court.
        widths: { 0: [3.1, 3.1, 4.4] },
        sizes: { T: [3.78, 2.78, 0] },
        solar: 10,
      },
    ],
    [
      'w924137250',
      'cityFlats',
      {
        front: 1,
        eaves: 12.02,
        parapet: 0.28,
        wall: 'gault:#c2a77d',
        frame: trim,
        rail: trim,
        balcony: [1.35],
        trim,
        walls: {
          0: ['FJw', 'FFw'],
          1: ['wBFwgFwB', 'wFFwDFwF'],
          2: ['wJw', 'wFw'],
          3: ['PBwwwwBP', 'PFwLLwFP'],
        },
        clad: { 1: ['....t...'] },
        finishes: { t: 'brick:#997258' },
        bands: [[2.95, 0.14, 'brick:#ab8767']],
        solar: 9,
      },
    ],
  ],
} satisfies StreetStudy
