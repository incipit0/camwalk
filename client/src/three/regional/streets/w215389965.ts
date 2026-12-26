import type { StreetStudy } from '../streetStudies'

// Seaby's Yard. Four houses of 2012–13 reached through the two lanes
// on either side of the short Richmond Road terrace. One outline, with
// three matching fronts and a fourth plan at the left looking into the yard.
// Cambridge 2000, 27 Apr 2014:
// https://cambridge2000.com/cambridge2000/html/2014/P42719031.html
// The 4 September 2024 report, paragraph 11.91, calls them three-storey
// link-detached houses. The low eaves and 8.2 m ridge from the EA survey
// suggest a storey within the roof. Use the OSM outline and gravel lane.
// Exact links, cladding, dormers, door positions and flight date unknown.
// https://democracy.cambridge.gov.uk/documents/s66730/2401354FUL%20137143%20Histon%20Road%20Committee%20Report.pdf#page=27
export default {
  homes: [
    {
      type: 'flushRow',
      edge: 2,
      eaves: 5.5,
      ridge: 8.2,
      depth: 9.85,
      wall: 'gault:#bcaa86',
      upper: 'plank:#958877',
      glazing: 'plain',
      garden: 'paved',
      footway: 2.1,
      paving: 'block',
      porch: 'hood',
      doorStyle: 'tall',
      lower: [
        [0.37, 1.25, 2],
        [0.73, 2, 3],
      ],
      upperWindows: [
        [0.21, 1.55, 2],
        [0.52, 1.75, 2],
        [0.82, 1.45, 2],
      ],
      dormers: [
        { at: 0.36, wide: 2, lights: 2, roof: 'flat', wall: 'zinc:#697175' },
        { at: 0.76, wide: 1.72, lights: 2, roof: 'flat', wall: 'zinc:#697175' },
      ],
      homes: [
        [
          'w215389958',
          'RLLL',
          {
            at: [8.65, 17.95, 27.25],
            each: {
              0: {
                paint: '#49504b',
                upper: 'plank:#a89980',
                lower: [[0.53, 2.2, 3]],
                dormers: [{ at: 0.52, wide: 2.6, lights: 3, roof: 'flat' }],
              },
              1: { paint: '#455055' },
              2: { paint: '#62554c' },
              3: { paint: '#424d50' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
