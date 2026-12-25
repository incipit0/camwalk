import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat } from './homeFinish'
import { cut } from './tenisonMasonry'

// Free-standing masonry in the finishes of the street files, for the places around Tenison Road.
// The scans carry their own colour, and only free faces accept a brick brighter than its scan.

export const tint = (finish: string) => coat(finish).tint

/** An upright face of any shape on the current wall. */
export function sheer(k: Kit, outline: Vec2[], z: number, finish: string) {
  const { tint, gain } = coat(finish)
  cut(k, outline, [], tint, z, gain)
}
export const panel = (k: Kit, [l, r]: Vec2, [low, high]: Vec2, z: number, finish: string) =>
  sheer(k, [[l, low], [r, low], [r, high], [l, high]], z, finish) // prettier-ignore

/** Four walls around a middle, without a top. */
export function pier(k: Kit, x: number, z: number, w: number, d: number, heights: Vec2, finish: string) {
  for (let i = 0; i < 4; i++) {
    const [long, out] = i % 2 ? [d, w / 2] : [w, d / 2]
    k.at(x, 0, z, (i * Math.PI) / 2, () => panel(k, [-long / 2, long / 2], heights, out, finish))
  }
}
