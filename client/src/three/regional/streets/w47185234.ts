import type { StreetStudy } from '../streetStudies'

// Vinery Road south of Danesbury Court. The homes of the whole street are in
// w3959599.ts. The railings, crossing and trees beside the recreation ground
// are in ../vineryParkPlan.ts. Places for cars follow the way on which they are
// measured.
export default {
  // The photographs have cars along both kerbs. Here they take turns, so that a
  // lane stays open, and keep off the crossing with its zigzags, the park gates,
  // the trunks at the east kerb and the drives.
  parking: [
    [1, 54, 1.9, 1],
    [1, 59.7, 1.88, 4],
    [1, 65.4, 1.91, 2],
    [1, 84.4, -1.9, 3],
    [1, 90.6, -1.88, 5],
    [1, 97, 1.9, 6],
    [1, 102.7, 1.87, 1],
    [1, 108.2, 1.9, 0],
    [1, 128.3, -1.9, 2],
    [1, 134.1, -1.88, 4],
    [1, 139.9, 1.9, 5],
    [1, 145.6, 1.88, 0],
    [2, 3.9, 1.9, 3],
    [2, 9.7, 1.89, 6],
  ],
} satisfies StreetStudy
