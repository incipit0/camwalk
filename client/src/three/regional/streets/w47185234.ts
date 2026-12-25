import type { StreetStudy } from '../streetStudies'

// Vinery Road south of Danesbury Court. The homes of the whole street are in
// w3959599.ts. Places for cars follow the way on which they are measured.
export default {
  // The photographs have cars along both kerbs. Here they take turns, so that a
  // lane stays open, and keep off the crossing, the park gates and the drives.
  parking: [
    [1, 42.8, 1.9, 1],
    [1, 48.5, 1.88, 4],
    [1, 59.8, 1.91, 2],
    [1, 82.6, -1.9, 3],
    [1, 88.4, -1.88, 5],
    [1, 97, 1.9, 6],
    [1, 102.7, 1.87, 1],
    [1, 108.2, 1.9, 0],
    [1, 127, -1.9, 2],
    [1, 132.8, -1.88, 4],
    [1, 139.9, 1.9, 5],
    [1, 145.6, 1.88, 0],
    [2, 3.9, 1.9, 3],
    [2, 9.7, 1.89, 6],
  ],
} satisfies StreetStudy
