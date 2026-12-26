import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

// Mayfield Primary School, r5507354. Follow the curved corner of OSM
// w119564218, inset on the lawn. Leave the two approaches w1234018756
// and w1443073558 open. The 13 December 2007 committee report records
// a school boundary fence (C/07/0667/CCM). Alignment and height estimated.
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20071213/Agenda/Agenda.pdf#page=48
export const garden: Vec2[] = [
  [-573.35, -1973.02],
  [-568.8, -1973.64],
  [-551, -1988.93],
  [-526.68, -2001.21],
  [-522.32, -2003.32],
  [-520.57, -2005.3],
  [-519.38, -2008.06],
  [-519.16, -2010.58],
]
export const parking: Vec2[] = [
  [-520.69, -2015.22],
  [-522.97, -2024.66],
]
export const railHeight = 1.45

// Cycle parking w1459150612. Returns over the centre form a low roof
// at 2.2 m. The stand positions and construction are estimates.
export const slab: [Vec2, Vec2, Vec2, Vec2] = [
  [-556.45, -2027.82],
  [-553.67, -2025.34],
  [-550.69, -2028.66],
  [-553.47, -2031.14],
]
const shelter: [Vec2, Vec2, Vec2, Vec2] = [
  [-555.99, -2027.82],
  [-553.69, -2025.8],
  [-551.15, -2028.66],
  [-553.45, -2030.68],
]

export default {
  bounds: [-574, -2032, -519, -1972],
  walls: [
    ['lawn', garden, 0.16, railHeight],
    ['parking', parking, 0.16, railHeight],
  ],
  solids: [['cycles', shelter, 2.3]],
  // Environment Agency 1 m TL4060, 2022 composites, flight P_10771
  // of 11 December 2019. Three mature crowns along Warwick Road and
  // two smaller clusters of first returns in the fork of the paths.
  // Positions under the crowns and spreads approximate. Species unknown.
  // https://environment.data.gov.uk/dataset/df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb
  // https://environment.data.gov.uk/dataset/13787b9a-26a4-4775-8523-806d13af58fc
  trees: [
    [-528.3, -2006.7, 10.6, 7],
    [-538.6, -1998, 11.8, 6],
    [-562, -1985.7, 13.2, 9],
    [-539.7, -2016.7, 5.7, 3.6],
    [-542.1, -2018.6, 4.6, 2.9],
  ],
} satisfies PlacePlan
