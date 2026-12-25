import type { StreetStudy } from '../streetStudies'

// Vinery Road from Seymour Street to Mill Road. The homes of the whole street are
// in w3959599.ts. Places for cars follow the way on which they are measured.
export default {
  // Cars fill most of the west kerb in photograph 6923023 and stand here and
  // there on the east side. Their places are illustrative, clear of the drives
  // and of the double yellow lines towards Mill Road.
  parking: [
    [0, 193.4, 1.92, 0],
    [0, 187.5, 1.9, 6],
    [0, 181.7, 1.91, 5],
    [0, 175.9, 1.9, 4],
    [0, 168, -1.91, 3],
    [0, 155.8, 1.91, 2],
    [0, 149.9, 1.9, 1],
    [0, 143.7, 1.92, 7],
    [0, 132.6, -1.9, 0],
    [0, 123.2, 1.91, 6],
    [0, 117.4, 1.9, 4],
    [0, 109, -1.92, 4],
    [0, 101, 1.9, 2],
    [0, 95, 1.91, 3],
    [0, 88.6, 1.9, 5],
  ],
} satisfies StreetStudy
