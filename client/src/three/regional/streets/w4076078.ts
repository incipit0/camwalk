import type { StreetStudy } from '../streetStudies'

// Hoadly Road, narrow end past Woodlark. Only the left footway serves the
// house fronts here. All pairs are studied together under w485537691.
// No. 1 and no. 3 share the last verge at the blind end, an estimate from
// the 1 March 2012 council report on 11/1482/FUL, §1.
// https://democracy.cambridge.gov.uk/documents/s9153/11.1482.FUL%20-%20Report.pdf
export default {
  footway: 2.15,
  tarmac: true,
  verges: [
    [0, -1, 13.9, 16.8],
    [0, -1, 29.9, 33, 7.9],
  ],
  posts: [[0, -1, 15.6, 'lamp']],
} satisfies StreetStudy
