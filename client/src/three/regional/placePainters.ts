/// <reference types="vite/client" />
import type { Feature } from '../../geo'
import { DetailPack } from '../blocks/detailPacks'
import type { Kit } from '../kit'
import type { roadSection } from './roadSection'

/** One file per group of streets or grounds, in places/<name>.ts. Its plan holds the position. */
export type Place = {
  /**
   * Paving, planting and furniture in map coordinates. Use terrain() for each
   * part, and yield between parts so that a walk can stream them.
   */
  paint?: (k: Kit) => Iterable<void> | void
  /** Draw one segment of a way listed in the plan. Runs inside terrain(). */
  ribbon?: (k: Kit, f: Feature, index: number, section: ReturnType<typeof roadSection>) => void
  /** The homes listed in the plan. Each draws the whole building in the frame of a block's mass(). */
  homes?: Record<string, (k: Kit, site: Feature) => void>
}

export const painters = new Map<string, Place & { id: string }>()
// Tiles show the standard streets and houses until their painters arrive.
const packs = new Map(
  Object.entries(import.meta.glob<Place>('./places/*.ts', { import: 'default' })).map(([path, load]) => {
    const id = path.split('/').at(-1)!.slice(0, -3)
    const source = { ids: [id], load: async () => [{ ...(await load()), id }] }
    return [id, new DetailPack(source, painters)]
  })
)
export const placePacks = [...packs.values()]
export const packsFor = (names: Iterable<string>) =>
  [...new Set(names)].flatMap((name) => packs.get(name) ?? [])
