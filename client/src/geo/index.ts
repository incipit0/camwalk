import data from './city.json'
import landscape from './landscape.json'

/** Local X east, Z south, in metres. Polygon rings do not repeat their first point. */
export type Vec2 = [number, number]
type Tags = Record<string, string>
export type Feature = { id: string; points: Vec2[]; holes?: Vec2[][]; tags: Tags }
export type Marker = { id: string; point: Vec2; tags: Tags }
type City = {
  source: string
  attribution: string
  copyright: string
  license: string
  projection: { lat: number; lon: number; east: number; north: number }
  bounds: [Vec2, Vec2]
  buildings: Feature[]
  parts: Feature[]
  roads: Feature[]
  bridges: Feature[]
  plazas: Feature[]
  water: Feature[]
  rivers: Feature[]
  grass: Feature[]
  walls: Feature[]
  trees: Marker[]
  pois: Marker[]
  entrances: Marker[]
}
export const city = { ...data, ...landscape } as unknown as City
export function project(lat: number, lon: number): Vec2 {
  const p = city.projection
  return [(lon - p.lon) * p.east, (p.lat - lat) * p.north]
}
