import type { Vec2 } from '../../geo'
import type { HomeRow } from './homeTypes'
import type { ShopStyle } from './parade'
import type { TerraceStudy } from './terracePlan'

export type ShopRow = {
  edge: number
  shops: ShopStyle[]
  wall: string
  floors?: number
  casements?: boolean
  /** Street-facing gable with a round light. Requires both local heights. */
  frontGable?: boolean
  // Local eaves and ridge over the foundation only where the rear wing
  // distorts the footprint sample or the bulk survey rejects the plot.
  heights?: Vec2
}

export type StreetStudy = {
  // Keep the existing walls, opening sizes and entrances on these
  // adjoining buildings. Only replace legacy glazing and shop interiors.
  joinery?: string[]
  terraces?: TerraceStudy
  // Suburban houses, bungalows and small flats by type. See homeTypes.ts.
  // The way can be a footpath. Any building ID may be listed once.
  homes?: HomeRow[]
  parade?: [id: string, row: ShopRow][]
  parking?: [segment: number, along: number, offset: number, paint: number][]
  // Tarmac footway in place of flags, along the whole way.
  tarmac?: boolean
  // Grass at the kerb of the footway: segment, side (1 is right of the mapped
  // direction), metres along it, and the height of a birch in the middle.
  verges?: [segment: number, side: -1 | 1, from: number, to: number, birch?: number][]
}

// Keep these files data only. Navigation uses the same garden gates, bays
// and parked vehicles as the renderer. The Node tools run synchronously
// under tsx and do not transform Vite's glob.
function fromDisk() {
  const folder = process.getBuiltinModule('node:path').join(import.meta.dirname, 'streets')
  const fs = process.getBuiltinModule('node:fs')
  const load = process.getBuiltinModule('node:module').createRequire(import.meta.url)
  const files: Record<string, StreetStudy> = {}
  for (const name of fs.readdirSync(folder).sort()) {
    if (/^[wr].*\d\.ts$/.test(name)) files[name] = load('./streets/' + name).default
  }
  return files
}

const files =
  import.meta.env?.MODE !== undefined
    ? import.meta.glob<StreetStudy>('./streets/[wr]*[0-9].ts', { eager: true, import: 'default' })
    : fromDisk()

export const studies = new Map<string, StreetStudy>()
export const shopRows = new Map<string, ShopRow>()
export const joinery = new Set<string>()
for (const [path, study] of Object.entries(files)) {
  const id = path.split('/').at(-1)!.slice(0, -3)
  studies.set(id, study)
  for (const building of study.joinery ?? []) joinery.add(building)
  for (const [building, row] of study.parade ?? []) shopRows.set(building, row)
}
