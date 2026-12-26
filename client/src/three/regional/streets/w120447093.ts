import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Low stores off the service road behind Signet Court. The council's
// 2026 plan and the gyratory survey put multiple trade yards in this block.
// https://cambridge.gov.uk/media/wptjq1k2/schedule-2569-cambridge-city-council.pdf#page=188
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
// Preserve the two long low roof lines mapped in the 2022 EA composite and
// the pitched shed at their foot. Estimate w171931882 from its neighbour.
// Bay count, cladding, access and actual uses unknown.
const range = {
  front: 0,
  eaves: 3.1,
  ridge: 3.1,
  wall: 'brick:#9e704e',
  cover: 'felt:#646965',
  trim: '#4d5553',
  door: '#4a5452',
  garageDoor: '#687574',
  piers: 0.08,
  sizes: { G: [2.91, 2.58, 0], s: [1.23, 0.71, 2] },
} satisfies BlockOptions

export default {
  blocks: [
    [
      'w171931885',
      'store',
      {
        front: 0,
        eaves: 3.5,
        ridge: 5,
        roof: 'gable',
        cover: 'zinc:#777d79',
        wall: 'brick:#a87758',
        garageDoor: '#636964',
        frame: '#e2ded3',
        door: '#464a47',
        trim: '#515857',
        walls: { 0: ['WGd'], 1: ['ws.'], 2: ['L'], 3: ['s.s.'] },
        widths: { 0: [2.69, 3.74, 1.77] },
        sizes: { G: [3.28, 3.02, 0] },
      },
    ],
    [
      'w171931873',
      'store',
      {
        ...range,
        front: 2,
        walls: { 0: ['s.s..s.s..s.'], 1: ['L'], 2: ['GGGdGGGGLGGGGG'], 3: ['w.'] },
      },
    ],
    [
      'w171931874',
      'store',
      {
        ...range,
        wall: 'brick:#a5785e',
        garageDoor: '#768994',
        walls: { 0: ['GGGGdGGG'], 1: ['.'], 2: ['.s..ss.'], 3: ['L'] },
      },
    ],
    [
      'w171931882',
      'store',
      {
        ...range,
        eaves: 2.74,
        ridge: 3.14,
        roof: 'mono',
        wall: 'plank:#777562',
        cover: 'zinc:#727571',
        walls: { 0: ['Lws'], 3: ['s'] },
      },
    ],
  ],
} satisfies StreetStudy
