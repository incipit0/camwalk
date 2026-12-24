import type { Vec2 } from '../../geo'
import type { ShopStyle } from './parade'

// Original, un-reversed edge indices. Include the two returns even
// where another road is nearer the middle of the parent building.
// Fronts and upper windows are estimates for the 2022–23 street, not
// a directory of tenants. The Grafton redevelopment changes this end.
// Grafton Daylight and Sunlight Report, front photographs, pp.34–40.
// https://greatercambridgeplanning.org/media/al1b4arq/cd1019a-grafton-centre-redevelopment-daylight-sunlight-report-part-1.pdf#page=34
// https://www.greatercambridgeplanning.org/media/vtzjorw0/grafton-area-masterplan-spd.pdf#page=35
// https://www.graftoncentreregeneration.co.uk/
export type ShopRow = {
  edge: number
  shops: ShopStyle[]
  wall: string
  floors?: number
  casements?: boolean
  // Local eaves and ridge over the foundation only where the rear wing
  // distorts the footprint sample or the bulk survey rejects the plot.
  heights?: Vec2
}
const gault = 'stock:#e8d9bb',
  red = 'brick:#d9ab8e',
  pale = 'plaster:#eee7d8'
export const burleighRows = new Map<string, ShopRow>([
  // North-east side from Burleigh Place to Adam and Eve Street.
  ['w1037936456', { edge: 5, wall: red, shops: ['berry', 'pine'] }],
  [
    'w1037936457',
    { edge: 7, wall: gault, casements: true, heights: [6.86, 9.04], shops: ['red', 'blue', 'ochre', 'black'] },
  ],
  ['w1037950896', { edge: 5, wall: red, casements: true, shops: ['plum', 'blue'] }],
  ['w1037950894', { edge: 3, wall: pale, shops: ['moss'] }],
  ['w171152265', { edge: 4, wall: gault, casements: true, shops: ['slate', 'pearl', 'pine'] }],
  ['w1037950895', { edge: 3, wall: red, shops: ['berry'] }],
  ['w1037936458', { edge: 3, wall: pale, shops: ['black'] }],
  ['w1037950893', { edge: 3, wall: gault, heights: [7.41, 8.94], shops: ['pearl', 'red', 'moss'] }],
  // Rear sheds here are only 3–5 m tall. The returns nearest the street
  // at 6–11 m off the way are 9.7–11.6 m above ground.
  ['w1037936459', { edge: 3, wall: pale, heights: [9.57, 11.52], floors: 3, shops: ['plum', 'ochre'] }],
  ['w1037936460', { edge: 8, wall: red, casements: true, shops: ['pine', 'blue', 'slate', 'black'] }],
  // South-west, opposite the Grafton and beyond Gibson House.
  ['w972913154', { edge: 3, wall: red, floors: 3, casements: true, shops: ['pine'] }],
  ['w1037950897', { edge: 4, wall: gault, shops: ['blue', 'moss', 'plum'] }],
  ['w1037936463', { edge: 2, wall: pale, heights: [6.8, 8.56], shops: ['black', 'red'] }],
  ['w172019945', { edge: 4, wall: gault, shops: ['berry'] }],
  ['w1037950898', { edge: 1, wall: red, shops: ['pearl'] }],
  ['w1037936461', { edge: 1, wall: gault, shops: ['slate'] }],
  ['w1037936462', { edge: 1, wall: pale, shops: ['pine'] }],
])
