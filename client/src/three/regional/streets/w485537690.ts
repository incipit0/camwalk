import type { StreetStudy } from '../streetStudies'

// Hoadly Road, short arm from Eachard to the cycleway. Keep the end
// open across the path. See w485537691 for homes and source notes.
// Verge lengths estimated between the drives on the OSM left footway.

// The Windsor Road plots beyond that path have a shared street study to
// the south-east (w4076085). Match its brick, windows and outer edge of
// the mapped pavement. The two sides have different building lines.
// Interwar pairs, garden walls and alterations, 28 September 2006
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20060928/Agenda/Item%208.1%20-%2045%20Windsor%20Road%20%28Castle%29.pdf
// Bays, arch, brick and drive at no. 83, brochure consulted 26 December 2026
// https://media.onthemarket.com/properties/715870/doc_0_3.pdf
// OSM party edges, rear additions and frontages. Heights paired from the
// EA 2022 regional composite. Details, porch colours and garden treatments
// are street-based estimates. The two end houses on each side stand free.
const brick = 'brick:#975d48'
const cream = 'render:#e6dfd2'
const tiles = 'tile:#82483a'
const windsor = {
  road: 'w4076085',
  type: 'tallBaySemi',
  wall: brick,
  quoins: false,
  footway: 7.6,
  gutter: '#393836',
  cover: 'plain:#5d4940',
  gardenWall: brick,
  stackWall: 'brick:#895340',
  bay: { top: 'roof', wide: 2.7, out: 0.7 },
  doorStyle: 'stained',
  flatBacks: true,
} as const
export default {
  footway: 2.15,
  tarmac: true,
  verges: [
    [0, -1, 11, 14.1, 6.8],
    [0, -1, 27.8, 30.6],
  ],
  posts: [[0, -1, 29.2, 'lamp']],
  homes: [
    {
      ...windsor,
      type: 'detached',
      edge: 3,
      eaves: 5.7,
      ridge: 7.7,
      depth: 9.4,
      rear: 2.85,
      homes: [
        [
          'w161887789',
          'C',
          {
            garden: 'hedge',
            flank: 'hedge',
            drive: 'front',
            paving: 'gravel',
            paint: '#253c4d',
            porch: 'arch',
            bay: { top: 'hip', twin: true, wide: 2.4, at: 0.795 },
            upperWindows: [
              [0.205, 1.8, 3],
              [0.5, 0.9, 1],
              [0.795, 1.8, 3],
            ],
          },
        ],
      ],
    },
    {
      ...windsor,
      type: 'gabledDetached',
      edge: 5,
      eaves: 5.5,
      ridge: 7.7,
      depth: 9.8,
      rear: [2.55, 3.4, 'lean'],
      gables: [{ wide: 3.65, top: 7.45, out: 0.27, wall: cream, timber: '#473830' }],
      homes: [
        [
          'w161887792',
          'L',
          { garden: 'wall', drive: 'side', paint: '#52372f', bay: { apron: tiles, top: 'flat' } },
        ],
      ],
    },
    {
      ...windsor,
      edge: 3,
      eaves: 6.1,
      ridge: 8.1,
      homes: [
        ['w161887780', 'L', { garden: 'privet', drive: 'side', bay: { apron: tiles }, paint: '#724238' }],
        ['w886042276', 'R', { garden: 'wall', drive: 'side', porch: 'glazed', paint: '#e3dfd6' }],
      ],
    },
    {
      ...windsor,
      edge: 3,
      eaves: 6.1,
      ridge: 8.25,
      upper: cream,
      homes: [
        ['w161887777', 'L', { garden: 'wall', drive: 'front', bay: { apron: tiles }, paint: '#314a4d' }],
        ['w886042277', 'R', { garden: 'hedge', drive: 'side', bay: { top: 'flat' }, paint: '#344034' }],
      ],
    },
    // The houses on the far side are a further three metres back.
    // The pavement w136841242 runs obliquely to the first drives.
    // Taper the crossings towards the first joined pair.
    {
      ...windsor,
      type: 'detached',
      edge: 1,
      homes: [
        [
          'w161887770',
          'L',
          {
            crossing: 7.11,
            eaves: 5.3,
            ridge: 7.7,
            upper: cream,
            porch: 'arch',
            garden: 'privet',
            drive: 'side',
            flank: 'hedge',
            bay: { top: 'hip', wide: 2.85, at: 0.735 },
            upperWindows: [
              [0.19, 1.35, 2],
              [0.735, 2, 3],
            ],
            paint: '#2f434a',
          },
        ],
        [
          'w161887779',
          'C',
          {
            crossing: 7.22,
            eaves: 5.9,
            ridge: 7.8,
            garden: 'wall',
            drive: 'front',
            porch: 'gable',
            bay: { top: 'flat', wide: 2.4, at: 0.79, twin: true },
            upperWindows: [
              [0.21, 1.85, 3],
              [0.5, 1, 2],
              [0.79, 1.85, 3],
            ],
            paint: '#633733',
          },
        ],
      ],
    },
    {
      ...windsor,
      edge: 1,
      eaves: 5.7,
      ridge: 8.15,
      cover: 'plain:#694d3f',
      homes: [
        [
          'w886042248',
          'L',
          { garden: 'wall', drive: 'side', crossing: 7.5, paving: 'block', paint: '#684638', porch: 'recess' },
        ],
        [
          'w161887794',
          'R',
          { garden: 'privet', drive: 'side', crossing: 7.33, bay: { apron: cream }, paint: '#233c43' },
        ],
      ],
    },
    {
      ...windsor,
      edge: 1,
      eaves: 6.05,
      ridge: 8.3,
      door: 3.4,
      lower: [[0.15, 1.45, 2]],
      upperWindows: [
        [0.15, 1.55, 2],
        [0.4, 0.95, 1],
      ],
      homes: [
        [
          'w886042249',
          'L',
          { garden: 'hedge', drive: 'front', porch: 'arch', paint: '#372d28', bay: { wide: 3, apron: tiles } },
        ],
        [
          'w161887797',
          'R',
          { garden: 'wall', drive: 'front', porch: 'glazed', paint: '#e2ded3', bay: { wide: 3, apron: cream } },
        ],
      ],
    },
    {
      ...windsor,
      edge: 1,
      eaves: 5.9,
      ridge: 8.2,
      homes: [
        [
          'w886042250',
          'L',
          { garden: 'privet', drive: 'side', upper: cream, paint: '#4c3b30', loft: ['light'] },
        ],
        ['w161887769', 'R', { garden: 'hedge', drive: 'side', bay: { apron: tiles }, paint: '#365149' }],
      ],
    },
    {
      ...windsor,
      type: 'timberedSemi',
      edge: 1,
      eaves: 6.05,
      ridge: 8.4,
      upper: 'dash:#c2b8a1',
      gables: [{ wide: 3.1, out: 0.79, top: 8, wall: cream, timber: '#433532' }],
      bay: { wide: 2.65, top: 'flat', apron: 'dash:#c2b8a1' },
      homes: [
        ['w886042251', 'L', { garden: 'wall', drive: 'side', paint: '#45332d' }],
        ['w161887804', 'R', { garden: 'privet', drive: 'side', paint: '#32534f', paving: 'gravel' }],
      ],
    },
  ],
} satisfies StreetStudy
