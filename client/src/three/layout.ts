import { Box3, Vector3 } from 'three'
import { type GameType, type MarketStall, type Zone } from '@camwalk/shared'
export const outdoor = (z: Zone) => z !== 'pub' && z !== 'cavendish' && z !== 'observatory'
export type Action = Zone | GameType | 'lore' | 'fire' | 'tea' | 'seat' | 'tip' | 'order'
export type Place = {
  label: string
  action: Action
  box: Box3
  reach: number
  seat?: Seat
  stall?: MarketStall
}
export type Seat = { x: number; z: number; yaw: number }

export function target(
  action: Action,
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  reach = 4
): Place {
  return {
    action,
    label,
    box: new Box3().setFromCenterAndSize(new Vector3(x, y, z), new Vector3(w, h, d)),
    reach,
  }
}
