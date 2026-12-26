import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Darwin Drive around the eastern and northern arms of the loop.
// The 10 February 2005 committee report on 107 describes the two-storey
// council pairs and the broad paved plot by Erasmus with its outer door:
// https://democracy.cambridge.gov.uk/Data/North%20Area%20Committee/20050210/Agenda/Item%2010.1%20-%20107%20Darwin%20Drive%20Cambridge%20Cambridgeshire%20CB4%203HQ.pdf
// July 2025 statement for 8, figs 2–3: tiled terrace, cream render
// between brick fronts, low pickets, shared walk and hipped back wing.
// https://docs.planning.org.uk/20250717/179/SYVP0YDXGRM00/9b5mit7wvoz0e2r3.pdf#page=4
// EA regional 1 m ranges at 60b48e4c, one eaves and ridge per pair,
// taking the other half where coverage stops at the party line. Hips,
// exact boundaries, allocation of six doors per long outline, lamps,
// finishes and infill on the west bend are estimates. The OSM back
// wings vary considerably even on otherwise matching houses.

const buff = 'gault:#c2af85'
const darker = 'gault:#b09b74'
const warm = 'brick:#a27357'
const cream = 'render:#ede9dc'
const tile = 'plain:#54483f'
const navy = '#303e54'
const green = '#37564a'
const white = '#e6e7e1'
const red = '#823832'
// Along the straights the paving needs another 35 cm to lap onto the
// mapped walks. Vary the length on the bends and where the straight
// terrace lines diverge from the walking route.
const pair: HomeChange = {
  crossing: 4.33,
  wall: buff,
  cover: tile,
  crest: '#5c4638',
  stackWall: darker,
  stackBand: 'brick:#936348',
  pots: 4,
  stack: 'far',
  trim: '#e3e3da',
  gutter: '#373736',
  doorStyle: 'half',
  porch: 'hood',
  hood: '#625b55',
  glazing: 'top',
  lower: [[0.66, 1.9, 3]],
  upperWindows: [
    [0.22, 1, 2],
    [0.68, 1.58, 3],
  ],
  garden: 'hedge',
  paving: 'concrete',
  drive: 'none',
  screen: 'some',
}
const outer: HomeChange = { ...pair, edge: 3, roof: 'hip', garden: 'fence' }
const inner: HomeChange = { ...pair, edge: 3, roof: 'gable', rear: [2.65, 3.4, 'lean'] }
const terrace: HomeChange = {
  ...pair,
  garden: 'picket',
  wall: warm,
  stackWall: 'brick:#855b49',
  roof: 'gable',
  paving: 'block',
  drive: 'front',
  rear: [5.05, 6.7, 'hip'],
  lower: [[0.65, 1.93, 3]],
  upperWindows: [
    [0.21, 0.96, 2],
    [0.67, 1.58, 3],
  ],
}

export default {
  // The parallel walks were mapped separately. Keep the carriageway
  // clear at the two opposite doglegs and both mouths of the loop.
  tarmac: true,
  posts: [
    [0, 1, 36, 'lamp'],
    [5, -1, 40, 'lamp'],
  ],
  homes: [
    // The two terraces facing each other between Akeman and Erasmus.
    // Looking west from the street, run from south to north.
    {
      type: 'councilPlain',
      ...terrace,
      edge: 2,
      eaves: 5.5,
      ridge: 7.5,
      depth: 9.1,
      homes: [
        [
          'w136865427',
          'LRLRLR',
          {
            each: {
              0: { paint: green, garden: 'fence', drive: 'none' },
              1: { paint: white, garden: 'open', drive: 'full' },
              2: { paint: navy, wall: buff, porch: 'lean' },
              3: { paint: red, wall: buff, garden: 'wall', loft: ['light'] },
              4: { paint: white, garden: 'open', drive: 'full' },
              5: { paint: '#477573', garden: 'hedge', rear: [2.65, 3.4, 'lean'] },
            },
          },
        ],
      ],
    },
    // Looking east, from the bend. Leave the shared route open under
    // the upper floor and the central rear projection.
    {
      type: 'councilPlain',
      ...terrace,
      edge: 16,
      eaves: 5.5,
      ridge: 7.5,
      depth: 8.5,
      homes: [
        [
          'w136865449',
          'LRLRLR',
          {
            each: {
              0: { paint: green, garden: 'hedge', drive: 'none', wall: darker },
              1: { paint: '#e8e9e4', porch: 'glazed', garden: 'fence' },
              2: { paint: navy, garden: 'picket', paving: 'concrete' },
              3: {
                wall: cream,
                paint: white,
                porch: 'none',
                door: 2.22,
                passage: [0.14, 1.13],
                lower: [[0.735, 1.85, 3]],
                rear: { eaves: 5.05, ridge: 6.7, roof: 'hip', open: 2.3 },
                garden: 'open',
                drive: 'full',
              },
              4: { paint: red, garden: 'picket', paving: 'flags' },
              5: {
                paint: '#272e35',
                garden: 'open',
                drive: 'full',
                rear: [2.65, 3.35, 'lean'],
                crossing: 4.25,
              },
            },
          },
        ],
      ],
    },
    // Diagonal semis flanking the bend. The long wall of w136865451
    // looks up toward Erasmus Close. The two paths reach different
    // sections of the curved inner walk w1443061540.
    {
      type: 'councilPlain',
      ...pair,
      edge: 5,
      eaves: 5.7,
      ridge: 7.8,
      depth: 7.85,
      plot: 5.2,
      homes: [
        [
          'w136865451',
          'LR',
          {
            each: {
              0: { paint: green, porch: 'lean', crossing: 0.95 },
              1: { paint: navy, garden: 'fence', drive: 'front', crossing: 1.3 },
            },
          },
        ],
      ],
    },
    // The southern half now has community use downstairs. Preserve
    // its domestic form and the hardstanding. The rear addition in
    // https://democracy.cambridge.gov.uk/documents/s57491/191453FUL%20-%20Report.pdf
    // (2021) is a proposal, absent from this outline. The northern
    // door faces the corner between the two roads. Give it a narrow
    // path to the dropped return at Erasmus, clear of the paired drive.
    {
      type: 'councilPlain',
      ...pair,
      eaves: 5.65,
      ridge: 7.4,
      depth: 7.85,
      homes: [
        [
          'w136869011',
          'L',
          {
            edge: 4,
            paint: green,
            plot: 13.95,
            garden: 'open',
            drive: 'none',
            screen: false,
            bins: false,
            crossing: 4.68,
            rear: [2.55, 3.25, 'lean'],
          },
        ],
        [
          'w430114028',
          'R',
          { edge: 2, garden: 'open', drive: 'full', paving: 'concrete', paint: white, crossing: 3.99 },
        ],
      ],
    },
    // Outer arc east to west. The short eave of w430114152 faces
    // Darwin with its twin rather than the side street by the gable.
    {
      type: 'councilPlain',
      ...outer,
      edge: 0,
      eaves: 5.4,
      ridge: 7.25,
      depth: 8,
      homes: [
        ['w430114152', 'R', { drive: 'front', paint: green, wall: cream, crossing: 3.42 }],
        ['w136867136', 'L', { paint: '#734237', garden: 'hedge' }],
      ],
    },
    {
      type: 'councilPlain',
      ...outer,
      depth: 7.6,
      eaves: 5.95,
      ridge: 7.85,
      homes: [
        ['w430114149', 'R', { garden: 'picket', paint: navy }],
        ['w136867134', 'L', { garden: 'wall', drive: 'front', paint: white }],
        [
          'w430114148',
          'R',
          {
            eaves: 6.35,
            ridge: 8.45,
            depth: 8,
            loft: ['lights'],
            paint: '#465461',
            garden: 'open',
            drive: 'full',
            paving: 'block',
          },
        ],
        ['w136867133', 'L', { eaves: 6.35, ridge: 8.45, depth: 8, paint: red, wall: cream, garden: 'hedge' }],
        ['w136867131', 'R', { eaves: 6.2, ridge: 7.8, paint: green, porch: 'lean' }],
        ['w430114160', 'L', { eaves: 6.2, ridge: 7.8, paint: white, wall: darker, garden: 'picket' }],
        ['w430114143', 'R', { eaves: 6.1, ridge: 7.75, drive: 'front', paint: navy }],
        ['w136867126', 'L', { eaves: 6.1, ridge: 7.75, paint: '#d3d8d4', garden: 'hedge' }],
        ['w430114140', 'R', { ridge: 7.6, garden: 'hedge', paint: red }],
        ['w136867135', 'L', { ridge: 7.6, wall: cream, drive: 'front', paving: 'gravel', paint: green }],
      ],
    },
    // Centre of the long straight. Six on the outside face the six
    // under the stepped rear roof on the inside. The outer drives
    // join w1443061537 where it leaves the roadside pavement.
    {
      type: 'councilPlain',
      ...terrace,
      edge: 3,
      eaves: 5.9,
      ridge: 7.9,
      depth: 8.3,
      wall: buff,
      stackWall: darker,
      homes: [
        [
          'w136865435',
          'LRLRLR',
          {
            each: {
              0: { paint: navy, drive: 'none', garden: 'hedge', crossing: 4.45 },
              1: { paint: white, garden: 'wall', paving: 'concrete', crossing: 4.12 },
              2: { paint: green, wall: darker, garden: 'open', drive: 'full', crossing: 3.85 },
              3: { paint: '#7c3933', garden: 'fence', porch: 'lean', crossing: 3.94 },
              4: { paint: '#c8d7cd', drive: 'none', wall: cream, crossing: 4.05 },
              5: { paint: navy, drive: 'none', garden: 'hedge', crossing: 4.28 },
            },
          },
        ],
      ],
    },
    {
      type: 'councilPlain',
      ...terrace,
      edge: 13,
      crossing: 4.25,
      eaves: 5.7,
      ridge: 7.5,
      depth: 7.55,
      wall: buff,
      stackWall: darker,
      homes: [
        [
          'w136865452',
          'LRLRLR',
          {
            each: {
              0: { paint: green, wall: cream, garden: 'hedge', drive: 'none' },
              1: { paint: navy, drive: 'full', garden: 'open', paving: 'concrete', crossing: 3.98 },
              2: { paint: '#282e32', garden: 'fence', porch: 'lean', crossing: 3.98 },
              3: { paint: white, garden: 'wall', drive: 'none' },
              4: { paint: red, garden: 'picket', rear: [2.65, 3.4, 'lean'], crossing: 3.78 },
              5: { paint: green, garden: 'hedge', rear: [2.65, 3.4, 'lean'] },
            },
          },
        ],
      ],
    },
    // Along this part the gates meet the roadside pavement itself
    // until the broad drive where the mapped walk turns back in.
    {
      type: 'councilPlain',
      ...outer,
      eaves: 6.3,
      crossing: 4.45,
      ridge: 8.05,
      depth: 7.8,
      homes: [
        ['w430114122', 'R', { eaves: 5.75, ridge: 7.95, depth: 7.35, paint: white, drive: 'front' }],
        ['w136867125', 'L', { eaves: 5.75, ridge: 7.95, depth: 7.35, paint: green, garden: 'hedge' }],
        ['w430114117', 'R', { ridge: 8.3, depth: 7.5, paint: navy, garden: 'wall', loft: ['light'] }],
        [
          'w136867128',
          'L',
          { ridge: 8.3, depth: 7.5, paint: '#eceadf', wall: cream, drive: 'front', garden: 'open' },
        ],
        ['w430114112', 'R', { paint: '#643d3b', drive: 'full', garden: 'open' }],
        ['w136867129', 'L', { paint: green, wall: darker, garden: 'picket' }],
        ['w430114108', 'R', { depth: 7.5, paint: navy, porch: 'glazed', garden: 'hedge' }],
        ['w136867132', 'L', { depth: 7.5, paint: white, wall: darker }],
        ['w430114100', 'R', { depth: 7.9, paint: '#355351', garden: 'wall', drive: 'front' }],
        [
          'w136867130',
          'L',
          {
            depth: 7.9,
            paint: red,
            garden: 'open',
            drive: 'full',
            paving: 'block',
            door: 1.35,
            crossing: 3.33,
          },
        ],
      ],
    },
    // South of the same straight. The pair on the bend faces north-west.
    {
      type: 'councilPlain',
      ...pair,
      eaves: 5.4,
      ridge: 7.7,
      depth: 7.5,
      edge: 2,
      plot: 5,
      homes: [
        [
          'w136865454',
          'LR',
          {
            each: {
              0: { paint: navy, drive: 'front', crossing: 1.63 },
              1: { paint: white, garden: 'fence', crossing: 2.87 },
            },
          },
        ],
      ],
    },
    // Small detached infill between the angled and straight runs.
    {
      type: 'infill',
      edge: 2,
      eaves: 5.25,
      ridge: 7.45,
      wall: 'gault:#c3a473',
      upper: cream,
      split: 2.8,
      trim: '#4b4a47',
      cover: 'concrete:#514e4b',
      gutter: '#3a3b3c',
      paint: '#b9bcbc',
      doorStyle: 'tall',
      drive: 'none',
      garden: 'wall',
      paving: 'flags',
      plot: 3.4,
      crossing: 0.35,
      homes: [['w1521053756', 'R']],
    },
    {
      type: 'councilPlain',
      ...inner,
      edge: 1,
      eaves: 5.7,
      ridge: 7.7,
      depth: 7.75,
      homes: [
        ['w136865429', 'R', { paint: navy, garden: 'fence' }],
        ['w430114106', 'L', { edge: 3, drive: 'front', wall: cream, paint: white }],
        [
          'w136865437',
          'R',
          { eaves: 5.8, ridge: 7.9, paint: green, porch: 'lean', drive: 'full', garden: 'open' },
        ],
        ['w430114110', 'L', { eaves: 5.8, ridge: 7.9, paint: '#743932', garden: 'picket' }],
        ['w136865436', 'R', { edge: 3, paint: white, wall: darker, garden: 'wall', drive: 'front' }],
        ['w430114115', 'L', { paint: navy, garden: 'hedge', porch: 'glazed' }],
        [
          'w136865442',
          'R',
          {
            edge: 7,
            eaves: 5.5,
            ridge: 7.6,
            paint: green,
            drive: 'front',
            paving: 'block',
            rear: [
              [4.4, [5, 6.55, 'hip']],
              [5.4, 2.8],
              [4, { eaves: 2.5, glazed: true }],
            ],
          },
        ],
        ['w430114119', 'L', { edge: 3, eaves: 5.5, ridge: 7.6, paint: '#dbddd5', garden: 'picket' }],
      ],
    },
    {
      type: 'councilPlain',
      ...inner,
      eaves: 5.8,
      ridge: 7.7,
      depth: 7.65,
      homes: [
        [
          'w136865457',
          'R',
          {
            eaves: 5.4,
            ridge: 7.2,
            crossing: 4.25,
            paint: green,
            wall: cream,
            rear: [
              [4.55, [4.75, 6.1, 'hip']],
              [8, 2.65],
            ],
            drive: 'full',
            garden: 'open',
          },
        ],
        ['w430114138', 'L', { eaves: 5.4, ridge: 7.2, paint: '#894238', garden: 'fence' }],
        ['w136865459', 'R', { paint: '#e0e2de', garden: 'wall', drive: 'front' }],
        ['w430114142', 'L', { paint: navy, porch: 'lean', paving: 'block' }],
        [
          'w136865444',
          'R',
          {
            edge: 1,
            eaves: 6,
            ridge: 7.8,
            paint: green,
            drive: 'full',
            garden: 'open',
            rear: [5.1, 6.55, 'hip'],
          },
        ],
        ['w430114144', 'L', { edge: 1, eaves: 6, ridge: 7.8, paint: white, garden: 'picket' }],
        ['w136865453', 'R', { edge: 1, paint: navy, wall: darker, porch: 'lean', drive: 'front' }],
        ['w430114147', 'L', { paint: red, garden: 'hedge' }],
      ],
    },
  ],
} satisfies StreetStudy
