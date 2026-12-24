import survey from './regionalHeights.json'

// © Environment Agency copyright and/or database right 2022. All rights reserved.
// © OpenStreetMap contributors. See tools/heights for the method and licences.
// Integer decimetres above the local ground. A third value identifies a pair
// of eaves along opposite edges of the *original* four-corner footprint.
type Dimensions = [number, number] | [number, number, 1 | 2]
const dimensions = survey.roofs as unknown as Record<string, Dimensions | undefined>

export function regionalHeight(id: string) {
  const row = dimensions[id]
  if (!Array.isArray(row)) return
  return {
    eaves: row[0] / 10,
    ridge: row[1] / 10,
    eaveEdge: row[2] === 1 ? (0 as const) : row[2] === 2 ? (1 as const) : undefined,
  }
}
