import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'

export type Elevation = {
  /** Endpoints of this face in map metres, in local left-to-right order. */
  a: Vec2
  b: Vec2
  /** Width, eave height, midpoint and horizontal rotation in radians. */
  w: number
  h: number
  x: number
  z: number
  yaw: number
}

export type BuildingDetail = {
  id: string
  name: string
  /** Primary regional model ID for a wing that shares its public approach. */
  partOf?: string
  /** Additional trading names at this particular entrance. */
  aliases?: string[]
  /** The map names a tenant whom no source confirms. Keep that name out of the directory. */
  tenantUnverified?: true
  /** Ground-level eye X/Z, then facade target X/Z and height in metres. */
  view: [number, number, number, number, number]
  wall?: string
  roof?: string
  /** Height above the eaves in metres. Zero gives a flat roof. */
  roofRise?: number
  eaves?: number
  /** Supply a complete shell and its elevations. Return false to use the default building. */
  mass?: (k: Kit, building: Feature) => boolean
  /** Main roof and wall line where lower bays project from the ground plan. */
  shell?: (building: Feature) => Feature
  /** Called in wall space. Return true to supply the full elevation. */
  facade?: (k: Kit, face: Elevation) => boolean
  /** Called once in map space, e.g. for roof lanterns or towers. */
  extra?: (k: Kit, building: Feature, h: number) => void
}
