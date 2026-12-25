import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { hedge as clipped, sheet } from '../placeParts'
import { panel, sheer, tint } from '../tenisonSouthParts'
import { at, bollards, hedge, store, wing } from './plans/tenisonSouthCourt'

// The corner of Tenison Road and George Pateman Court: a low service wing with a tiled roof,
// louvred doors and the name of the court in dark letters, a small store beside it, slabs under
// the overhang of the community building, bollards and a red-leaved hedge.
// Seen in July 2023: https://www.geograph.org.uk/photo/7906812
// The Environment Agency survey of 11 December 2019 has the wing 2.5 to 3.8 m high. Its length to
// the west and the places of the bollards are estimates.
const brick = 'gault:#c0a473',
  tiles = tint('concrete:#6a5140'),
  white = 'enamel:#e9e7df'

/** A lean-to which rises away from the road. X runs north along its front and Z towards the road. */
function lean(k: Kit, { from, to, front, back }: typeof wing, low: number, high: number) {
  const deep = front - back,
    w = to - from
  k.at(from, 0, front, 0, () => {
    panel(k, [0, w], [-0.12, low], 0, brick)
    const ring: Vec2[] = [
      [0, -0.12],
      [deep, -0.12],
      [deep, high],
      [0, low],
    ]
    k.at(w, 0, 0, Math.PI / 2, () => sheer(k, ring, 0, brick))
    k.at(w, 0, -deep, Math.PI, () => panel(k, [0, w], [-0.12, high], 0, brick))
    sheet(
      k,
      [
        [-0.05, low - 0.02, 0.2],
        [w + 0.15, low - 0.02, 0.2],
        [w + 0.15, high + 0.05, -deep - 0.1],
        [-0.05, high + 0.05, -deep - 0.1],
      ],
      tiles
    )
    k.box(w / 2, low - 0.1, 0.18, w + 0.2, 0.14, 0.05, white)
  })
}

const place: Place = {
  *paint(k) {
    // Slabs from under the overhang to the pavement, laid along the front.
    terrain(k, () =>
      k.convexGround([at(-0.6, 0), at(-0.6, 4.4), at(13.2, 4.4), at(13.2, 0)], 0.012, 'flags:#b9b2a4')
    )
    yield
    const [x, z] = at(0, 0)
    rigid(k, k.ground(...at(11.5, 0)), () =>
      k.at(x, 0, z, yawOf(at(0, 0), at(1, 0)), () => {
        lean(k, wing, 2.45, 3.75)
        lean(k, store, 1.45, 1.8)
        // Louvred plant room doors towards the road.
        k.box((wing.from + wing.to) / 2 + 0.6, 1.12, wing.front + 0.03, 1.5, 2.2, 0.06, white)
        for (let y = 0.35; y < 2.15; y += 0.14)
          k.box((wing.from + wing.to) / 2 + 0.98, y, wing.front + 0.07, 0.64, 0.05, 0.05, 'enamel:#c9c7bf')
        k.box((store.from + store.to) / 2, 0.68, store.front + 0.03, 1.1, 1.3, 0.05, white)
        k.at(wing.to + 0.02, 0, (wing.front + wing.back) / 2, Math.PI / 2, () =>
          k.sign(0, 2.02, 0.03, 3.5, 0.32, 'GEORGE PATEMAN COURT', 'transparent', '#33302c', 0, {
            font: 'Arial,sans-serif',
            height: 0.72,
            border: false,
          })
        )
      })
    )
    yield
    for (const [bx, bz] of bollards)
      rigid(k, k.ground(bx, bz), () => {
        k.cyl(bx, 0.5, bz, 0.07, 0.07, 1, 'metal:#a9adae', 10)
      })
    yield
    clipped(k, hedge, 1.2, 0.8, '#6f7a3e')
  },
}
export default place
