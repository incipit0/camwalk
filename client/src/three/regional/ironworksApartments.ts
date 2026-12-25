import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'
import { coping, downpipe, fronted, pierced, roof, upright, type Opening } from './ironworksParts'
import { threshold, walls } from './placeParts'

// Flats at the corner of Hazell Street, 2021 to 2023, by Rock Townsend.
// Elevations and photographs of September 2023:
//   https://www.rocktownsend.co.uk/residential-projects/phase-2-mill-road-cambridge
// The drawing is a little narrower than the mapped outline, so its bays are
// spread to fit. Estimated: the east side, which repeats the west, the finish
// of the attic windows and the level of the ground floor. The beds and paths
// round the building belong to places/libraryCourt.ts.
const brick = 'brick:#dbe3f6',
  trim = 'plaster:#f3e8d2',
  iron = 'metal:#33373a',
  glaze = 'glass:#4a5660',
  shaded = 'brick:#93939f',
  glazedBrick = 'brick:#a07f88',
  zinc = 'metal:#7b8388'
// The ground floor lies below the middle of the sloping site.
const floor = -0.3,
  storey = 3.02,
  parapet = 13.5,
  eave = 14.85,
  ridge = 17.6,
  attic = 7.43
const sill = (n: number) => floor + 0.78 + n * storey
const tall = 2.17

/** Four flat strips just in front of the current plane, from the middle of the foot. */
function ring(k: Kit, w: number, h: number, t: number, z: number, finish: string) {
  for (const s of [-1, 1]) {
    panel(k, (s * (w - t)) / 2, h / 2, z, t, h, finish)
    panel(k, 0, h / 2 + (s * (h - t)) / 2, z, w - 2 * t, t, finish)
  }
}
/** Steel window in one sheet of glass, with bars across it. */
const steel =
  (cols: number, rows: number, rail = 0): Opening['fill'] =>
  (k, w, h) => {
    panel(k, 0, h / 2, 0.01, w, h, glaze)
    ring(k, w, h, 0.07, 0.035, iron)
    for (let i = 1; i < cols; i++)
      panel(k, (i / cols - 0.5) * w, h / 2, 0.03, i * 2 === cols ? 0.08 : 0.035, h, iron)
    for (let i = 1; i < rows; i++) panel(k, 0, (i / rows) * h, 0.03, w, i === rail ? 0.09 : 0.03, iron)
  }
const wide = steel(4, 4, 2),
  slim = steel(1, 4, 2),
  corner = steel(2, 4, 2)

type Bay = [centre: number, kind: 'wide' | 'slim' | 'bare' | 'corner' | 'blind']
const long: Bay[] = [
  [2.1, 'wide'],
  [5.7, 'slim'],
  [7.6, 'slim'],
  [13, 'wide'],
  [15.9, 'bare'],
  [19.2, 'slim'],
  [22, 'wide'],
  [25.8, 'wide'],
  [28.7, 'slim'],
  [32, 'bare'],
  [34.9, 'wide'],
  [40.3, 'slim'],
  [42.2, 'slim'],
  [45.7, 'wide'],
]
// From the east at the north end. The south end is its mirror image.
const short: Bay[] = [
  [-8.1, 'corner'],
  [-6.07, 'slim'],
  [-3.19, 'slim'],
  [-1.16, 'blind'],
  [1.27, 'slim'],
  [3.25, 'slim'],
  [5.96, 'blind'],
  [8.1, 'corner'],
]
const kinds = {
  wide: { w: 3.1, fill: wide },
  slim: { w: 1.1, fill: slim },
  bare: { w: 1, fill: slim },
  corner: { w: 1.25, fill: corner },
}
const opening = (kind: keyof typeof kinds, x: number, y: number): Opening => ({
  ...kinds[kind],
  x,
  y,
  h: tall,
  deep: 0.14,
  plain: true,
})
/** Pale brick frame, flush with the wall. */
const frame = (k: Kit, x: number, y: number, w = 1.1, h = tall) =>
  k.at(x, y - 0.11, 0, 0, () => ring(k, w + 0.22, h + 0.22, 0.11, 0.012, trim))

/** Glazed guard along the parapet, on the current wall. */
function guard(k: Kit, from: number, to: number) {
  const w = to - from,
    x = (from + to) / 2,
    n = Math.max(1, Math.round(w / 1.8))
  panel(k, x, parapet + 0.6, -0.12, w, 0.9, 'glass:#6d7f88')
  for (const y of [0.12, 1.1]) k.box(x, parapet + y, -0.12, w, 0.08, 0.08, iron)
  for (let i = 0; i <= n; i++) k.box(from + (i / n) * w, parapet + 0.6, -0.12, 0.06, 1, 0.06, iron)
}

/** Back of an entrance: a pair of glazed doors beside the letter boxes. */
const lobby: Opening['fill'] = (k, w, h) => {
  panel(k, 0, h / 2, 0, w, h, glazedBrick)
  k.at(-0.55, 0, 0, 0, () => {
    panel(k, 0, h / 2, 0.02, 1.9, h - 0.05, glaze)
    ring(k, 1.9, h - 0.05, 0.08, 0.05, iron)
    panel(k, 0, h / 2, 0.05, 0.12, h, iron)
    panel(k, 0, h - 0.6, 0.05, 1.8, 0.08, iron)
  })
  panel(k, 1.05, 1.35, 0.03, 0.7, 0.6, 'metal:#b9bcbb')
}
/** Louvred or plain service door on the wall. */
const service = (k: Kit, x: number, foot: number, w: number, finish = 'metal:#3b4144') => {
  panel(k, x, (foot + 2.63) / 2, 0.02, w, 2.63 - foot, finish)
  for (let y = 0.35; y < 2.5; y += 0.3) panel(k, x, y, 0.03, w - 0.16, 0.03, 'metal:#24282a')
}

export function apartments(k: Kit, site: Feature) {
  walls(k, site, parapet, (face, base, i) => {
    const { w } = face
    if (i % 2) {
      const mirror = i === 1 ? 1 : -1
      const holes: Opening[] = []
      for (const [c, kind] of short)
        for (let n = 0; n < 4; n++) {
          const x = c * mirror,
            y = sill(n)
          // The doors to the stores stand to the right at the north end.
          if (i === 1 && !n && c > 1) continue
          if (kind !== 'blind') holes.push(opening(kind as 'slim', x, y))
          if (kind !== 'corner' && n) frame(k, x, y)
        }
      pierced(k, [-w / 2, w / 2], [base, parapet], brick, holes)
      if (i === 1) {
        service(k, 3.25, threshold(k, site, face, 3.25), 1.6)
        k.box(2.2, 2.3, 0.08, 0.22, 0.22, 0.14, '#e8e6de')
      }
      downpipe(k, 0, base, eave - 0.35, iron)
      for (const s of [-1, 1]) {
        coping(k, [Math.min(s * attic, (s * w) / 2), parapet], [Math.max(s * attic, (s * w) / 2), parapet])
        guard(k, s > 0 ? attic : -w / 2 + 0.12, s > 0 ? w / 2 - 0.12 : -attic)
        // Twin gables with clipped tops, flush with the wall
        const [out, flat, inner] = [attic, 4.35, 3.15].map((x) => x * s)
        const x = 3.75 * s,
          half = 0.55
        const [l, r] = [x - half, x + half]
        const head = 15.98
        pierced(k, [l, r], [parapet, head], brick, [
          { x, y: 12.75 + 0.8, w: 0.98, h: 1.2, deep: 0.14, plain: true, fill: slim },
        ])
        const slope = (u: number) => {
          const v = Math.abs(u)
          return v > 4.35
            ? ridge - ((v - 4.35) / (attic - 4.35)) * (ridge - eave)
            : v < 3.15
              ? eave + (v / 3.15) * (ridge - eave)
              : ridge
        }
        const edge = [out, flat, inner, 0].sort((p, q) => p - q)
        // Either side of the framed panel, then over it
        const side = (from: number, to: number) => {
          const tops = [from, ...edge.filter((u) => u > from && u < to), to].reverse()
          upright(k, [[from, parapet], [to, parapet], ...tops.map((u): Vec2 => [u, slope(u)])], brick)
        }
        side(edge[0], l)
        side(r, edge[3])
        upright(
          k,
          [
            [l, head],
            [r, head],
            ...[r, ...edge.filter((u) => u > l && u < r).reverse(), l].map((u): Vec2 => [u, slope(u)]),
          ],
          brick
        )
        frame(k, x, 12.86, 0.98, 3.05)
        for (let j = 1; j < 4; j++) coping(k, [edge[j - 1], slope(edge[j - 1])], [edge[j], slope(edge[j])], 0.3)
      }
      return
    }
    // The west side runs from the north end and the east side from the south.
    const west = i === 2
    const along = (c: number) => (west ? c - w / 2 : w / 2 - c)
    const holes: Opening[] = []
    for (const [c, kind] of long)
      for (let n = 0; n < 4; n++) {
        const x = along(c)
        if (west && !n) {
          if (c < 8) continue
          if (c === 13 || c === 34.9) {
            const foot = threshold(k, site, face, x) + 0.02
            holes.push({
              x,
              y: foot,
              w: 3.1,
              h: 2.85 - foot,
              deep: 1.5,
              lining: glazedBrick,
              plain: true,
              fill: lobby,
            })
            continue
          }
        }
        holes.push(opening(kind as 'slim', x, sill(n)))
        if (kind === 'slim') frame(k, x, sill(n))
      }
    pierced(k, [-w / 2, w / 2], [base, parapet], brick, holes)
    if (west)
      for (const [c, size] of [
        [5.7, 1.4],
        [9.4, 0.95],
        [38.4, 0.95],
      ])
        service(k, along(c), threshold(k, site, face, along(c)), size)
    // Bricks stand out in upright ribs over every bay, below the parapet.
    for (const [c, kind] of long) {
      const size = kind === 'wide' ? 3.1 : 1.1,
        n = kind === 'wide' ? 11 : 4
      for (let j = 0; j < n; j++)
        panel(k, along(c) + ((j + 0.5) / n - 0.5) * size, 12.8, 0.012, 0.09, 0.86, shaded)
    }
    coping(k, [-w / 2, parapet], [w / 2, parapet])
    for (const [from, to] of [
      [0.3, 3.9],
      [20.4, 27.4],
      [44, w - 0.3],
    ])
      guard(k, Math.min(along(from), along(to)), Math.max(along(from), along(to)))
    // Attic wall behind the terraces
    k.at(0, 0, attic - 9.45, 0, () => {
      panel(k, 0, (parapet + eave) / 2 - 0.1, 0, w - 0.4, eave - parapet + 0.2, brick)
      for (const c of [5.7, 14, 19.2, 24, 28.7, 34, 42.2])
        panel(k, along(c), parapet + 0.55, 0.02, 1.2, 1, glaze)
    })
  })
  fronted(k, site, 1, (w, depth, at) => {
    const share = (x: number) => x / w + 0.5
    const line: Vec2[] = [
      [-attic, eave],
      [-4.35, ridge],
      [-3.15, ridge],
      [0, eave],
      [3.15, ridge],
      [4.35, ridge],
      [attic, eave],
    ]
    line.slice(1).forEach(([x, y], i) => {
      const [u, v] = line[i]
      roof(
        k,
        at,
        [
          [share(u), 0.02, v],
          [share(x), 0.02, y],
          [share(x), depth - 0.02, y],
          [share(u), depth - 0.02, v],
        ],
        zinc
      )
    })
    for (const s of [-1, 1]) {
      const [a, b] = [s * attic, (s * w) / 2].sort((p, q) => p - q)
      const y = parapet - 0.12
      roof(
        k,
        at,
        [
          [share(a), 0, y],
          [share(b), 0, y],
          [share(b), depth, y],
          [share(a), depth, y],
        ],
        'matte:#a9aaa6'
      )
      for (const back of [10.2, 37.6]) {
        const [x, z] = at(share(s * 3.75), back)
        k.box(x, ridge + 0.2, z, 1.1, 0.4, 1.6, 'metal:#6b7275')
      }
    }
  })
}
