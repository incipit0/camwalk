import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { pitched } from './placeParts'
import { quad } from './wychfieldParts'

// White concrete frames with brick panels, by Lyster and Grillet, 1967 to 1968, for the courts
// and the groundsman's house of Trinity College at the Old Field.
//   Seen over the field, 6 September 2000:
//   https://www.cambridge2000.com/cambridge2000/html/0009/P9062439.html
export const frame = 'paintedStock:#eceae2',
  panel = 'stock:#ffffff',
  metal = 'metal:#a3aaae'
const night = 'glass:#4a5a66'

/**
 * One wall in its own frame, from X zero to w. `glass` lists windows from floor to beam as middle
 * and width, and `posts` the uprights between the corners.
 */
export function framed(
  k: Kit,
  w: number,
  low: number,
  floors: number[],
  { glass = [], posts = [] }: { glass?: Vec2[]; posts?: number[] } = {}
) {
  const top = floors[floors.length - 1]
  quad(k, 0, w, low, top, 0, panel)
  floors.forEach((high, i) => {
    const from = i ? floors[i - 1] : 0.1
    for (const [x, wide] of glass) {
      const h = high - 0.6 - from
      quad(k, x - wide / 2, x + wide / 2, from, from + h, 0.02, night)
      for (const s of [-1, 1]) k.box(x + (s * wide) / 2, from + h / 2, 0.04, 0.07, h, 0.08, '#dfddd4')
      k.box(x, from + h * 0.62, 0.04, wide, 0.06, 0.06, '#dfddd4')
    }
    k.box(w / 2, high - 0.3, 0.05, w + 0.2, 0.6, 0.22, frame)
  })
  for (const x of [0.12, ...posts, w - 0.12]) k.box(x, (low + top) / 2, 0.06, 0.3, top - low, 0.22, frame)
}

/** Framed walls round a rectangle about the origin, below a pyramid or a hipped metal roof. */
export function framedBlock(
  k: Kit,
  w: number,
  d: number,
  low: number,
  floors: number[],
  ridge: number,
  side: (i: number, w: number) => { glass?: Vec2[]; posts?: number[] } | undefined
) {
  for (let i = 0; i < 4; i++) {
    const [across, deep] = i % 2 ? [d, w] : [w, d]
    k.at(0, 0, 0, (i * Math.PI) / 2, () =>
      k.at(-across / 2, 0, deep / 2, 0, () => framed(k, across, low, floors, side(i, across)))
    )
  }
  const eaves = floors[floors.length - 1]
  const turn = d > w
  const [half, deep] = turn ? [d / 2, w / 2] : [w / 2, d / 2]
  k.at(0, 0, 0, turn ? Math.PI / 2 : 0, () =>
    pitched(k, {
      w: half,
      d: deep,
      eaves,
      ridge,
      finish: metal,
      wall: frame,
      hips: [deep - 0.1, deep - 0.1],
      over: 0.1,
      trim: frame,
    })
  )
}
