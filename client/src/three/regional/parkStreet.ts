import { city, type Feature } from '../../geo'
import { region } from '../../geo/region'
import { streetSections } from '../streetSections'

// Park Street and eastern Jesus Lane share a bend in the regional network.
// The third arm, western Jesus Lane, is in core. Give each outside footway
// its own mitre at the more precise core node, as in coreRoads.
const [join, west] = city.roads.find((f) => f.id === 'w3993126')!.points
const north = region.roads.find((f) => f.id === 'w3992990')!.points.at(-2)!
const east = region.roads.find((f) => f.id === 'w53580498')!.points[1]
export const parkCorner = {
  point: streetSections([north, join, west])[1].point,
  end: 1,
  back: 6.05,
  low: 0.005,
}
export const jesusCorner = { point: streetSections([west, join, east])[1].point, end: 0, back: 5, low: 0.004 }

export function parkMouth(f: Feature, index: number) {
  if (f.id === 'w3992990' && index === f.points.length - 2) return parkCorner
  if (f.id === 'w53580498' && index === 0) return jesusCorner
}
