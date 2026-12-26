import type { StreetStudy } from '../streetStudies'

// Equipment yard off Swann's Road. Smaller, flat-roofed counter by the
// entrance facing the spur and a much longer pitched hall at the far end.
// Site context in Camcycle, Autumn 2026. EA 2022 composite heights. Estimate
// the office floor, roof plant, openings, colour bands and loading bays.
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
export default {
  blocks: [
    [
      'w145247502',
      'store',
      {
        front: 3,
        floors: 2,
        ground: 2.91,
        eaves: 5.5,
        ridge: 5.5,
        wall: 'zinc:#afbab9',
        base: 'brick:#a17055',
        parapet: 0.27,
        frame: '#3c494a',
        trim: '#414749',
        door: '#364d48',
        canopy: 'slab',
        panel: 'board:#487060',
        glazing: 'top',
        sizes: { W: [2.36, 1.42, 3], P: [1.75, 1.27, 2] },
        plant: [[5.29, 6.81, 2.67, 1.4, 0.76]],
        walls: { 3: ['WPW', 'WDW'], 2: ['wWwW', 'ws.L'], 0: ['s.w'], 1: ['.'] },
      },
    ],
    [
      'w145247504',
      'store',
      {
        front: 3,
        eaves: 5.8,
        ridge: 6.9,
        roof: 'gable',
        roofLights: 7.1,
        wall: 'zinc:#a8b1b0',
        cover: 'zinc:#757f80',
        frame: '#435757',
        trim: '#3c494c',
        door: '#435854',
        garageDoor: '#778986',
        bands: [
          [0.13, 1.21, 'brick:#a17055'],
          [4.81, 0.68, 'board:#487060'],
        ],
        walls: { 0: ['WwdG'], 3: ['L.GGdG.'], 1: ['s..s..s'], 2: ['Ls.'] },
        widths: { 3: [4.04, 4.31, 5.4, 5.43, 2.15, 5.42, 3.97] },
        sizes: { G: [4.57, 4.4, 0], s: [2.32, 0.93, 3] },
      },
    ],
  ],
} satisfies StreetStudy
