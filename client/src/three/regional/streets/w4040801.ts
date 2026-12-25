import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Bateman Mews, the town houses of 1983 and 1984 by Cambridge Design between the
// villas of Bateman Street and the Botanic Garden.
//
// Measured: eaves, ridges and the low stores, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Seen: mottled buff brick, slate roof, small black windows, black oriels through two
// floors with a dark red panel, and red or black doors beside open parking between
// white piers. Numbers 7 and 8 in November 2000,
// https://www.cambridge2000.com/cambridge2000/html/0011/PB032780.html
// Dates and architect: https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
//
// Estimates: the number of homes, from bays like those of numbers 7 and 8, which of
// them have a garage door, and the whole side towards the garden.
const brick = 'gault:#b6a17c' as const,
  slate = 'slate:#5b6162' as const,
  black = '#26292b',
  red = '#7d2f2b'

/** Hung on the wall from the first floor to the head of the second-floor windows. */
const oriel = (middle: number): NonNullable<BlockOptions['add']>[number] => ({
  type: 'oriel',
  at: [middle - 0.75, middle + 0.75, -0.6, 0],
  above: 3.05,
  eaves: 7.55,
  floors: 3,
  wall: `board:${black}`,
  frame: black,
  trim: black,
  walls: { 0: ['X', '.', 'X'] },
  clad: { 0: ['.', 'r', '.'] },
  finishes: { r: `board:${red}` },
})
/** A row of homes, each a bay with its door and a bay with an oriel over the car. */
const mews = (count: number, long: number, open: number[], changes: BlockOptions = {}): BlockOptions => {
  const bays = Array.from({ length: count }, (_, i) => i),
    wide = long / count
  // Neighbours mirror each other, so that doors and parking come in pairs.
  const pair = (i: number, near: string, far: string) => (i % 2 ? near + far : far + near)
  return {
    front: 2,
    floors: 3,
    ground: 2.75,
    wall: brick,
    cover: slate,
    frame: black,
    sill: '#5f6365',
    trim: '#3b3f41',
    gutter: black,
    lintel: undefined,
    bands: [],
    canopy: 'none',
    gablePosts: false,
    door: red,
    garageDoor: red,
    sizes: {
      w: [0.95, 1.05, 1],
      s: [0.75, 0.75, 1],
      W: [2, 1.25, 3],
      F: [1.9, 2.05, 2],
      U: [3, 2.35, 1],
      G: [2.4, 2.1, 1],
    },
    walls: {
      2: [
        bays.map((i) => pair(i, 'w', '.')).join(''),
        bays.map((i) => pair(i, 'w', '.')).join(''),
        bays.map((i) => pair(i, 'd', open.includes(i) ? 'U' : 'G')).join(''),
      ],
      0: [
        bays.map((i) => pair(i, 'w', 'W')).join(''),
        bays.map((i) => pair(i, 's', 'F')).join(''),
        bays.map((i) => pair(i, 'w', 'F')).join(''),
      ],
      1: ['.s.', '.s.', '...'],
      3: ['.s.', '.s.', '...'],
    },
    rail: black,
    roofLights: wide * 2,
    add: bays.map((i) => oriel(wide * (i + (i % 2 ? 0.75 : 0.25)))),
    ...changes,
  }
}

export default {
  blocks: [
    ['w186162529', 'courtFlats', mews(6, 32.9, [1, 4], { eaves: 7.9, ridge: 10.6, door: '#2b2e30' })],
    ['w172026945', 'courtFlats', mews(13, 75.5, [0, 3, 6, 7, 10], { eaves: 7.9, ridge: 10.5 })],
    ['w172026905', 'courtFlats', mews(3, 15.9, [1], { eaves: 7.9, ridge: 10.5, door: '#33424a' })],
    // Between two of the rows.
    ['w172026937', 'store', { front: 2, eaves: 2.5, wall: brick, street: ['.L.'], door: black }],
    // Garages across the lane, below the rear of number 52.
    [
      'w172026872',
      'store',
      { front: 0, eaves: 2.9, wall: brick, street: ['G'], pitch: 2.85, garageDoor: '#4b5254', trim: '#d5d2c6' },
    ],
  ],
} satisfies StreetStudy
