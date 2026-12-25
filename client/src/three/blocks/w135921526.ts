import type { Vec2 } from '../../geo'
import { fan, inCollege, panel, roof, wall } from '../regional/hughesHall'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Cedar and glass garden room by Shillam and Smith, 1997.
// Lawn side, deck and west end: Cambridge 2000, photographs of 13 February 2004.
// https://www.cambridge2000.com/cambridge2000/html/2004/P21313845.html
// Roof levels: Environment Agency 1 m lidar. The back and the east end are estimates.
const cedar = 'matte:#a9774c',
  board = 'matte:#94643d',
  // Lighter than the walls, because the underside never sees the sky.
  soffit = 'matte:#dcb184',
  weathered = 'matte:#8f8577',
  frame = '#b98a5c',
  steel = '#76828a',
  glass = 'glass:#4a585c',
  deck = 'matte:#8d8a82',
  edge = 'metal:#7b858b'
const [west, east, front, back] = [21.9, 36.3, 36.55, 42.55],
  high = 4.05,
  low = 3.2,
  sill = 0.24,
  foot = -0.6
const over = (v: number) => high + ((low - high) * (v - front)) / (back - front)

const model: BuildingDetail = {
  id: 'w135921526',
  name: 'Garden Lecture Room, Hughes Hall',
  partOf: 'w135921496',
  view: [1092, 349, 1098, 340.1, 2.2],
  wall: cedar,
  roof: edge,
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    inCollege(k, () => {
      wall(k, [west, front], [east, front], (w) => {
        panel(k, 0, w, foot, sill, 0, '#4c443b')
        panel(k, 0, w, sill, high, 0, frame)
        const rail = 2.75,
          top = 3.72,
          posts = [0.05, 1.45, 4.05, 10, 13.2, w - 0.05]
        // Clerestory lights over the whole front.
        const lights = [
          [0.15, 1.35],
          [1.55, 3.95],
          [4.15, 6.98],
          [7.08, 9.9],
          [10.1, 13.1],
          [13.3, w - 0.1],
        ]
        for (const [a, b] of lights) {
          k.box((a + b) / 2, (rail + 0.17 + top) / 2, 0.015, b - a, top - rail - 0.17, 0.03, steel)
          panel(k, a + 0.05, b - 0.05, rail + 0.24, top - 0.05, 0.034, glass)
        }
        for (const i of [1, 4, 5]) {
          const [a, b] = lights[i]
          panel(k, a, b, sill + 0.04, rail - 0.06, 0.012, glass)
          if (i < 5) k.box((a + b) / 2, 1.5, 0.03, 0.05, rail - sill, 0.05, steel)
        }
        // A boarded door and two sliding panels.
        for (const [a, b, z] of [
          [0.15, 1.38, 0.03],
          [4.15, 7.08, 0.09],
          [7.02, 9.95, 0.05],
        ]) {
          k.box((a + b) / 2, (sill + rail) / 2, z, b - a, rail - sill, 0.06, cedar)
          for (let y = sill + 0.2; y < rail - 0.05; y += 0.2)
            k.box((a + b) / 2, y, z + 0.032, b - a, 0.018, 0.006, board)
        }
        for (const x of posts) k.box(x, (sill + top) / 2, 0.06, 0.12, top - sill, 0.12, frame)
        k.box(w / 2, rail + 0.03, 0.06, w, 0.18, 0.12, frame)
        k.box(w / 2, top + 0.08, 0.05, w, 0.18, 0.1, frame)
        // Raking brackets carry the deep eaves.
        for (const x of posts) k.rod(x, 3.45, 0.1, x, 3.98, 1.05, 0.035, frame, 5)
      })
      const end = (a: Vec2, b: Vec2, paint: (w: number) => void) =>
        wall(k, a, b, (w) => {
          fan(
            k,
            [
              [0, foot],
              [w, foot],
              [w, over(b[1])],
              [0, over(a[1])],
            ],
            0,
            weathered
          )
          for (let x = 0.3; x < w; x += 0.3) k.box(x, 1.35, 0.008, 0.02, 3.2, 0.016, 'matte:#7d7467')
          paint(w)
        })
      end([east, front], [east, back], () => panel(k, 0, 0.9, sill, 3.4, 0.03, glass))
      end([west, back], [west, front], (w) => {
        panel(k, w - 0.9, w, sill, 3.4, 0.03, glass)
        // West door from the garden steps.
        k.box(w - 2.85, 1.25, 0.03, 1.15, 2.2, 0.06, frame)
        k.box(w - 2.85, 1.25, 0.065, 0.95, 2, 0.02, glass)
        k.box(w - 2.45, 1.2, 0.09, 0.03, 0.4, 0.04, 'metal:#a9adad')
        k.box(w - 2.85, -0.22, 0.35, 1.5, 0.72, 0.7, deck)
      })
      wall(k, [east, back], [west, back], (w) => {
        panel(k, 0, w, foot, low, 0, weathered)
        k.box(w / 2, low, 0.1, w + 0.3, 0.12, 0.14, edge)
      })
      // Thin sloping roof with a boarded soffit in front.
      const [l, r, n, f] = [west - 0.3, east + 0.3, front - 1.2, back + 0.15]
      const p = (u: number, v: number, y: number): P3 => [u, over(v) + y, v]
      roof(k, [p(l, n, 0.16), p(r, n, 0.16), p(r, f, 0.16), p(l, f, 0.16)], edge)
      roof(k, [p(l, front, -0.02), p(r, front, -0.02), p(r, n, -0.02), p(l, n, -0.02)], soffit)
      k.box((l + r) / 2, over(n) + 0.07, -n, r - l, 0.2, 0.05, steel)
      for (const u of [l, r])
        k.box(
          u,
          over((n + f) / 2) + 0.07,
          -(n + f) / 2,
          0.05,
          0.2,
          Math.hypot(f - n, over(n) - over(f)),
          steel,
          -Math.atan((over(n) - over(f)) / (f - n))
        )
      if (k.scope !== 'district') return
      // Deck and two broad steps. The ground falls towards the west end.
      for (let i = 0; i < 3; i++) {
        const depth = 1.75 + i * 0.38,
          y = sill - 0.03 - i * 0.17
        k.box((west + east) / 2, y, -(front - depth / 2), east - west, 0.06, depth, deck)
        k.box((west + east) / 2, y - 0.12, -(front - depth + 0.08), east - west, 0.18, 0.04, '#3f3a34')
      }
      for (let i = 1; i < 12; i++)
        k.box((west + east) / 2, sill + 0.003, -(front - i * 0.145), east - west, 0.014, 0.012, '#5e5b54')
      for (const u of [west + 0.12, east - 0.12]) {
        k.rod(u, sill, -(front - 1.65), u, 1.15, -(front - 1.65), 0.022, 'metal:#a9adad', 6)
        k.rod(u, -0.3, -(front - 2.45), u, 0.75, -(front - 2.45), 0.022, 'metal:#a9adad', 6)
        k.rod(u, 1.15, -(front - 1.65), u, 0.75, -(front - 2.45), 0.022, 'metal:#a9adad', 6)
      }
    })
    return true
  },
}
export default model
