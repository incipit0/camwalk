import type { StreetStudy } from '../streetStudies'

// Linden Close. OSM front steps, footways and rear returns. Roofs follow
// the EA 2022 regional composite. The January 2026 site analysis describes the
// two-storey pairs and terraces, hips, casements, facing brick and render.
// Numbers of lights, garden boundaries, porches, tints and wing heights
// are inferred. The college block opposite is in the Histon Linden place.
// https://docs.planning.org.uk/20260106/179/T7GSUNDXHUQ00/2t740z5qgo0h201a.pdf#page=4
// https://democracy.cambridge.gov.uk/documents/s18073/121576FUL%20-%20Report.pdf#page=21
export default {
  homes: [
    // Both runs keep the hedge line back from the surfaced edge (4.7 m
    // from the centre of the close). The westernmost drive is on a bend.
    // The short run by the college's eastern end. Trace both sides of the
    // step on 314 and 557 so that the house door stays in the recess.
    {
      type: 'councilPlain',
      crossing: 4.63,
      edge: 3,
      depth: 8.4,
      eaves: 5.9,
      ridge: 7.75,
      wall: 'gault:#bfa979',
      cover: 'plain:#59463a',
      garden: 'wall',
      drive: 'none',
      footway: 5.35,
      porch: 'hood',
      rear: [2.5, 3.25, 'lean'],
      lower: [[0.69, 1.57, 2]],
      upperWindows: [
        [0.23, 0.85, 2],
        [0.71, 1.46, 2],
      ],
      homes: [
        ['w1211137553', 'L', { crossing: 4.4, paint: '#4d5044', garden: 'hedge', drive: 'front' }],
        ['w1211137554', 'R', { edge: 5, wall: 'painted:#e3ddce', paint: '#7b3e33' }],
        [
          'w169224314',
          'L',
          { edge: [7, 1], door: 1.62, lower: [[0.74, 1.34, 2]], front: [2.5, 3.15, 'lean'], paint: '#484949' },
        ],
        ['w1211137555', 'R', { rear: [2.45, 3.15, 'cross'], garden: 'picket', paint: '#74513e' }],
        ['w1211137556', 'L', { edge: 5, wall: 'dash:#c4b090', paint: '#475749' }],
        ['w1211137557', 'R', { edge: [5, 1], front: [2.45, 3.15, 'lean'], garden: 'privet', paint: '#373944' }],
      ],
    },
    // At the bend the pitches steepen and the eaves drop.
    {
      type: 'councilPlain',
      crossing: 4.63,
      edge: 3,
      depth: 8.75,
      eaves: 5.05,
      ridge: 7.95,
      wall: 'brick:#a16d54',
      cover: 'plain:#6a4e3c',
      garden: 'hedge',
      rear: [2.55, 3.2, 'lean'],
      footway: 5.25,
      porch: 'hood',
      heads: [2.16, 4.5],
      upperWindows: [
        [0.22, 0.95, 2],
        [0.68, 1.5, 3],
      ],
      homes: [
        ['w169224327', 'L', { edge: 5, paint: '#34434b', garden: 'wall' }],
        ['w175257292', 'R', { wall: 'render:#e6dbca', paint: '#813931', drive: 'front', paving: 'block' }],
        ['w169224331', 'L', { edge: 5, paint: '#494535', garden: 'beds' }],
        ['w175257298', 'R', { wall: 'painted:#ded6c4', paint: '#34534f' }],
        ['w169224343', 'L', { depth: 9.8, garden: 'picket', paint: '#723127' }],
        ['w175257303', 'R', { depth: 9.8, drive: 'front', garden: 'open', paving: 'flags' }],
      ],
    },
    // Three pairs face the short east-west path, well north of the
    // carriageway even where a nearer way runs down their side walls.
    {
      type: 'councilPlain',
      // Here the gates meet the separate walk. The corner by w4076023 already joins it.
      road: 'w4076024',
      edge: 3,
      eaves: 5.8,
      ridge: 7.7,
      depth: 8.8,
      wall: 'gault:#c4b080',
      cover: 'plain:#54473e',
      rear: [2.5, 3.3],
      porch: 'lean',
      drive: 'none',
      garden: 'hedge',
      homes: [
        ['w169224345', 'L', { depth: 10.55, paint: '#375046' }],
        ['w175257281', 'R', { crossing: 0.77, depth: 10.55, paint: '#76352c', garden: 'fence' }],
        ['w169224311', 'L', { crossing: 0.77, depth: 8.45, paint: '#4c4840', garden: 'picket' }],
        ['w175257290', 'R', { crossing: 0.77, edge: 5, depth: 8.45, wall: 'render:#e6e0d4', paint: '#3b4956' }],
        ['w169224325', 'L', { crossing: 0.77, edge: 5, paint: '#6d4936' }],
      ],
    },
    // South side. Keep one full roof across each long pair.
    {
      type: 'councilPlain',
      crossing: 4.63,
      edge: 1,
      eaves: 6,
      ridge: 7.85,
      depth: 10.9,
      wall: 'gault:#b6a37b',
      cover: 'concrete:#604c40',
      porch: 'hood',
      garden: 'wall',
      footway: 5.25,
      upperWindows: [
        [0.24, 1.05, 2],
        [0.7, 1.86, 3],
      ],
      homes: [
        ['w587220133', 'R', { garden: 'hedge', paint: '#743629' }],
        ['w587220136', 'L', { wall: 'render:#e5ded2', porch: 'glazed', paint: '#414452' }],
        ['w169224332', 'R', { garden: 'beds', drive: 'front', paving: 'block', paint: '#2c4340' }],
        ['w169224340', 'R', { depth: 10.6, eaves: 5.75, paint: '#843f30' }],
        ['w175257297', 'L', { depth: 10.6, eaves: 5.75, garden: 'hedge', paint: '#4b504b' }],
      ],
    },
    {
      type: 'councilPlain',
      crossing: 4.63,
      edge: 3,
      depth: 8.8,
      eaves: 5.85,
      ridge: 7.7,
      rear: [2.6, 3.4, 'lean'],
      wall: 'gault:#bba781',
      cover: 'plain:#5d493e',
      porch: 'lean',
      garden: 'hedge',
      footway: 5.25,
      homes: [
        ['w169224313', 'R', { garden: 'wall', paint: '#354444' }],
        ['w175257296', 'L', { wall: 'painted:#e4decd', drive: 'front', paint: '#634539' }],
      ],
    },
  ],
} satisfies StreetStudy
