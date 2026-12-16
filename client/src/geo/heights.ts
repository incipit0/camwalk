import records from './heights.json'

// © Environment Agency copyright and/or database right 2022. All rights reserved.
// © OpenStreetMap contributors. See tools/heights for the method and licences.
// The first two entries are decimetres above bare ground. Pitched roofs have
// a one-metre grid of unsigned decimetres above the eaves, row-major east/south.
type Roof = [number, number] | [number, number, number, number, number, string]
const rows = records as unknown as Record<string, Roof | undefined>
const profiles = new Map<string, string>()

export function surveyHeight(id: string) {
  const row = rows[id]
  if (row) return { eaves: row[0] / 10, ridge: row[1] / 10 }
}

/** Return a roof elevation in game metres, offset to the chosen wall height. */
export function surveyLift(id: string, x: number, z: number, h: number) {
  const row = rows[id]
  if (!row) return
  if (row.length === 2) return h
  const [, , left, top, width, encoded] = row
  let data = profiles.get(id)
  if (data === undefined) {
    data = atob(encoded)
    profiles.set(id, data)
  }
  const u = x - left
  const v = z - top
  const height = data.length / width
  if (u < 0 || v < 0 || u > width - 1 || v > height - 1) return h
  const col = Math.min(Math.floor(u), width - 2)
  const line = Math.min(Math.floor(v), height - 2)
  const i = line * width + col
  const fx = u - col
  const fz = v - line
  const a = data.charCodeAt(i) * (1 - fx) + data.charCodeAt(i + 1) * fx
  const b = data.charCodeAt(i + width) * (1 - fx) + data.charCodeAt(i + width + 1) * fx
  return h + (a * (1 - fz) + b * fz) / 10
}
