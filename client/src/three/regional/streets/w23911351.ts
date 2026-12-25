import type { StreetStudy } from '../streetStudies'

// Lichfield Road, the arm from the west and the bend. Tarmac footways as wide as
// those of the rest of the road, with no verge at the bend, and one lamp at the
// kerb beside the flats:
// https://www.geograph.org.uk/photo/8100718 (July 2025)
// https://www.geograph.org.uk/photo/7729869 (March 2024)
// The homes of both arms are in w23911352.ts.
export default {
  tarmac: true,
  footway: 2.8,
  posts: [[1, -1, 103, 'lamp']],
} satisfies StreetStudy
