import type { PlacePlan } from '../../places'

// Screened edges of 221 Hills Road. Two representative crowns on the
// western and southern verges. Centres and dimensions estimated from the
// description in section 1 of the May 2013 application report.
// https://democracy.cambridge.gov.uk/documents/s19313/13-0409-FUL%20Report.pdf#page=2
export default {
  bounds: [1470, 2133, 1485, 2148],
  trees: [
    [1462.2, 2121.3, 11.3, 8.6],
    [1475.3, 2158.1, 10.5, 7.6],
  ],
} satisfies PlacePlan
