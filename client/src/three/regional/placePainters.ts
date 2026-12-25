/// <reference types="vite/client" />
import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { roadSection } from './roadSection'

/** One file per group of streets or grounds, in places/<name>.ts. */
export type Place = {
  /** Any point in the 135 m tile that carries the ground, and its reach in metres. */
  at: Vec2
  reach?: number
  /**
   * Paving, planting and furniture in map coordinates. Use terrain() for each
   * part, and yield between parts so that a walk can stream them.
   */
  paint?: (k: Kit) => Iterable<void> | void
  /** Draw one segment of a way listed in the plan. Runs inside terrain(). */
  ribbon?: (k: Kit, f: Feature, index: number, section: ReturnType<typeof roadSection>) => void
  /**
   * Ordinary homes and sheds that need no search result of their own. Each
   * painter supplies the whole building in the frame of a block's mass().
   */
  homes?: Record<string, (k: Kit, site: Feature) => void>
}

export const painters = new Map(
  Object.entries(import.meta.glob<Place>('./places/*.ts', { eager: true, import: 'default' })).map(
    ([path, place]) => [path.split('/').at(-1)!.slice(0, -3), place]
  )
)
export const placeHomes = new Map([...painters.values()].flatMap(({ homes }) => Object.entries(homes ?? {})))
