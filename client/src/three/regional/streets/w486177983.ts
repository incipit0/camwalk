import type { StreetStudy } from '../streetStudies'

// Comar Mews, the track behind the library and the houses looking north onto
// Hartington Grove. The January 2016 builder's account describes the three
// sunken houses with charred cedar, zinc, aluminium and glass balustrades.
// https://www.deananddean.org.uk/projects/comar-mews/
// The Friends' 2021 walk identifies the workshop, Victorian house on the
// east side and seven 1960s houses on the former nursery to the west.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=3
// The opposite backland bungalow follows the revised June 2014 proposal,
// §§2.3, 8.11–8.15, not a measured as-built section.
// https://democracy.cambridge.gov.uk/documents/s24681/140272FUL%20-%20Report.pdf
// Heights otherwise follow EA 1 m survey ranges where present. Opening
// positions, roof shape at the mews, setbacks and garden edges are estimates.
export default {
  homes: [
    {
      type: 'lowSemi',
      road: 'w23911368',
      edge: 2,
      eaves: 5.5,
      ridge: 7.3,
      roof: 'gable',
      wall: 'gault:#bb9f72',
      cover: 'concrete:#554e48',
      drive: 'front',
      porch: 'canopy',
      lower: [
        [0.38, 1.15, 2],
        [0.73, 2.76, 3],
      ],
      upperWindows: [
        [0.22, 1.25, 2],
        [0.47, 1.12, 2],
        [0.75, 2.54, 3],
      ],
      homes: [
        [
          'w172167266',
          'R',
          {
            eaves: 4.35,
            ridge: 7.4,
            ridges: 'across',
            heads: [2.25, 4.11],
            tall: [1.19, 0.98],
            garden: 'hedge',
            paint: '#6a4633',
          },
        ],
        ['w172167324', 'L', { eaves: 5.83, garden: 'beds', panels: 'board:#705641', paint: '#405253' }],
        ['w172167321', 'R', { eaves: 5.3, flank: 'hedge', garden: 'open', paint: '#5a6255' }],
      ],
    },
    {
      type: 'stoneBayVilla',
      road: 'w23911368',
      edge: 4,
      eaves: 6.3,
      ridge: 8.14,
      depth: 8.3,
      wall: 'brick:#a96551',
      sides: 'gault:#b19970',
      rear: [
        [5.1, [5.37, 6.15, 'gable']],
        [3.5, 2.67],
      ],
      garden: 'privet',
      paving: 'tiles',
      homes: [
        ['w176954414', 'R', { paint: '#244339' }],
        ['w176954426', 'L', { paint: '#4e3433', piers: 'cap' }],
      ],
    },
    {
      type: 'lowBungalow',
      road: 'w23721098',
      // Carry the gravel onto the margin of the service drive.
      crossing: 2,
      edge: 1,
      depth: 10.5,
      eaves: 2.5,
      ridge: 5.6,
      roof: 'hip',
      wall: 'brick:#ab795c',
      cover: 'concrete:#5e5a57',
      lower: [
        [0.11, 1.86, 2],
        [0.28, 1.87, 2],
        [0.71, 2.05, 3],
        [0.9, 1.82, 2],
      ],
      porch: 'hood',
      garden: 'open',
      drive: 'front',
      paving: 'gravel',
      homes: [['w448287811', 'C', { paint: '#555553' }]],
    },
  ],
  blocks: [
    // The lower floor is below grade. Keep the two visible levels and
    // the three separately entered homes in the single mapped outline.
    [
      'w486177984',
      'cityFlats',
      {
        front: 2,
        floors: 2,
        eaves: 5.58,
        ridge: 5.58,
        wall: 'plank:#554a40',
        upper: 'zinc:#64686a',
        parapet: 0.17,
        frame: '#3b4245',
        rail: 'glass',
        balcony: [0.9],
        slab: '#5b6061',
        canopy: 'none',
        door: '#46413d',
        walls: { 2: ['FBFBFB', 'dWdWdW'], 0: ['BFBFBF', 'WFWFWF'], 1: ['nn.', '.w.'], 3: ['.nn', '.w.'] },
        sizes: { W: [1.97, 1.76, 2], F: [1.7, 2.16, 2] },
        paths: false,
      },
    ],
    // High-level workshop lights above a broad pair of service doors.
    [
      'w496949937',
      'store',
      {
        front: 3,
        eaves: 4.1,
        ridge: 5.5,
        roof: 'gable',
        ridges: 'across',
        cover: 'slate:#585e62',
        wall: 'brick:#a1715b',
        frame: '#e5e6da',
        head: 3.26,
        roofLights: 3.72,
        glazing: 'bars',
        walls: { 3: ['wDL'], 0: ['WWWWw'], 1: ['ww'], 2: ['wwWWw'] },
        sizes: { w: [1.3, 1.53, 2], W: [2.1, 1.81, 3] },
        door: '#3f5654',
        canopy: 'hood',
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
