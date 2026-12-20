import {
  millGate,
  millPavement,
  millPavingEdge,
  millPavingLevel,
  millCheeks,
  millOfficeWall,
  millParapet,
  millPoint,
  millQuayFaces,
  millQueue,
  millStair,
  millStairPoint,
} from '@camwalk/shared'
import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'

const deck = 'aggregate:#fffaf3'
const rail = 'metal:#425d74'
const { height } = millGate

// Centre each drop on the walking slope. The half treads at the head
// and foot meet the paving and floating landing at their exact heights.
function flight(k: Kit) {
  const { top, bottom, half, rise, tread, count, apron } = millStair
  const a = millStairPoint(top)
  k.at(a[0], apron, a[1], yawOf(a, millStairPoint(bottom)), () => {
    function strip(x: number, y: number, u: number, v: number, tint: string) {
      k.tri([x, y, -half], [x, y, half], [u, v, half], tint)
      k.tri([x, y, -half], [u, v, half], [u, v, -half], tint)
    }
    let start = 0
    for (let i = 0; i < count; i++) {
      const edge = (i + 0.5) * tread
      const y = -i * rise
      // Recess the edge of the grit panel into a graphite strip and
      // bevel the exposed lip to catch a sliver of sky from below.
      strip(start, y, edge - 0.063, y, 'aggregate:#f3f4f0')
      strip(edge - 0.063, y, edge - 0.013, y, 'aggregate:#616667')
      strip(edge - 0.013, y, edge, y - 0.01, 'metal:#d2d3c7')
      strip(edge, y - 0.01, edge, y - rise, 'metal:#77848b')
      start = edge
    }
    strip(start, -count * rise, bottom - top, -count * rise, deck)
  })
}

// Carry the hire walk's blue edge, timber rubbing strip and three rails
// around the queue. Each segment shares its first post with the previous one.
function waterEdge(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    k.box(w / 2, 0.014, -0.046, w, 0.133, 0.092, '#172d39')
    k.box(w / 2, height - 0.079, -0.042, w, 0.156, 0.088, '#255580')
    k.box(w / 2, 0.173, 0.016, w - 0.026, 0.068, 0.038, '#837057')
    for (const h of [0.338, 0.757, 1.265]) k.rod(0, h, 0, w, h, 0, h > 1 ? 0.031 : 0.018, rail)
    const n = Math.ceil(w / 1.517)
    for (let i = 1; i <= n; i++) {
      const x = (w * i) / n
      k.rod(x, height, 0, x, 1.265, 0, 0.03, rail)
      k.box(x, height, -0.021, 0.11, 0.01, 0.095, rail)
    }
  })
}

export function millQuayDetail(k: Kit) {
  millRim(k)
  flight(k)
  for (const face of millQuayFaces) k.convexGround(face, height, deck)
  const [corner, south, end, hatch] = millQueue
  // Align three panels with the seams in the ticket office pontoon.
  const span = (south[1] - corner[1]) / 3
  function panel(a: number, b: number, tint: string) {
    k.convexGround(
      [
        [corner[0], a],
        [corner[0], b],
        [hatch[0], b],
        [hatch[0], a],
      ],
      height,
      tint
    )
  }
  let start = corner[1]
  for (let i = 1; i < 3; i++) {
    const z = corner[1] + span * i
    panel(start, z - 0.006, deck)
    panel(z - 0.006, z + 0.006, 'aggregate:#566778')
    start = z + 0.006
  }
  panel(start, south[1], deck)
  waterEdge(k, millPoint(0, 0), corner)
  waterEdge(k, corner, south)
  waterEdge(k, south, end)
}

// The pub photograph shows buff brick with darker coping. Keep the wall
// thickness on the high side of the steps, clear of the walking width.
function returnWall(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b)
  const start = millPavingLevel(a[1])
  const end = millPavingLevel(b[1])
  const y = (start + end) / 2
  const { width, coping } = millParapet
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const span = Math.hypot(w, end - start)
    const pitch = Math.atan2(end - start, w)
    // Pitch the brickwork with its cap. Shift the base of the box
    // downhill in its local frame so the top stays on the wall line.
    const half = (y + 0.58) / 2
    k.box(
      w / 2 + half * Math.sin(pitch),
      y + 0.46 - half * Math.cos(pitch),
      -width / 2,
      span + 0.019,
      half * 2,
      width,
      'stock:#c1b694',
      0,
      0,
      pitch
    )
    k.box(w / 2, y + 0.47, -width / 2, span + 0.04, 0.055, 0.247, 'stone:#8b8074', 0, 0, pitch)
    const n = Math.ceil(span / 0.6)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      k.box(
        t * w,
        start + (end - start) * t + 0.531,
        -width / 2,
        span / n - 0.008,
        0.076,
        coping,
        i % 3 === 0 ? 'stock:#656c73' : 'stock:#5d666e',
        0,
        0,
        pitch
      )
    }
  })
}

function millRim(k: Kit) {
  const point = ([x, z]: Vec2): [number, number, number] => [x, millPavingLevel(z), z]
  for (const [a, b, c] of millPavement) {
    k.tri(point(a), point(b), point(c), 'setts:#af9d90', [a, b, c])
  }
  for (const wall of [...millCheeks, millOfficeWall]) {
    for (let i = 1; i < wall.length; i++) returnWall(k, wall[i - 1], wall[i])
  }
  // Drop the exposed edge to the dry ground along the street and
  // Granta Place so the upper walk has a solid edge from either end.
  for (let i = 1; i < millPavingEdge.length; i++) {
    const a = point(millPavingEdge[i - 1])
    const b = point(millPavingEdge[i])
    const u: [number, number, number] = [a[0], a[1] - 0.38, a[2]]
    const v: [number, number, number] = [b[0], b[1] - 0.38, b[2]]
    k.tri(a, b, v, 'stone:#ab9e90')
    k.tri(a, v, u, 'stone:#ab9e90')
  }
}
