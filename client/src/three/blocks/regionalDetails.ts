import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'

export const ivory = 'portland:#efe4cc',
  pale = 'portland:#dbceb6',
  recess = 'portland:#a3937e'
export const iron = 'metal:#383437'
export const near = ([x, z]: Vec2, u: number, v: number) => Math.hypot(x - u, z - v) < 0.6

export function forecourt(k: Kit, left: number, right: number, depth: number) {
  const y = -0.029,
    stone = 'flags:#dbcfc2'
  k.tri([left, y, 0], [left, y, depth], [right, y, depth], stone)
  k.tri([left, y, 0], [right, y, depth], [right, y, 0], stone)
}
