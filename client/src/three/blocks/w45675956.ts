import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { threshold, walls } from '../regional/placeParts'
import {
  dark,
  deck,
  glaze,
  inside,
  pane,
  pierced,
  plantRoom,
  revolver,
  swingDoor,
  uplight,
} from '../regional/stationOffices'
import { jamb } from '../regional/stationSquareFacades'
import type { BuildingDetail } from './types'

// 10 Station Road by Perkins+Will, about 2024.
// Bays, gold fins, portal, corner windows, white top floor, louvres and the blank
// stair core on the west side: developer's photographs, one of them from 2025.
// https://www.cb1cambridge.co.uk/offices/10-station-road
// Outline of the stair core, 2.2 m beyond the mapped wall: surveyed site plan of
// October 2025, and heights scaled from the street section (0.4 m either way), in
// https://democracy.cambridge.gov.uk/documents/s71678/4%20Feb%20Committee%20Plans%20Pack.pdf
// Estimated: height of the core, bays of the east side beyond the first three,
// both rear wings, and the size of the plant room.
const brick = 'stock:#fff4dc',
  stone = 'portland:#efedf0',
  white = 'matte:#e6e7e4',
  gold = 'metal:#c6a95f'
const wide = 2.05,
  pier = 1.125,
  bay = wide + pier,
  ground: Vec2 = [0.15, 3.65],
  rows: Vec2[] = [
    [4.5, 7.45],
    [8.1, 11.05],
    [11.7, 14.65],
  ],
  seams = [4.4, 7.95, 11.4, 14.98],
  deep = 0.26

/** The gold fin stands to the left on one floor and to the right on the next. */
const window = (k: Kit, gap: Vec2, [sill, head]: Vec2, floor: number, z = -deep) =>
  glaze(k, gap, [sill, head], z, {
    bars: [floor % 2 ? 0.32 : 0.68],
    bar: [0.08, 0.22, gold],
    sill: deep + 0.04,
  })

/** Glass that turns the corner at one end of a wall, without a post outside. */
function corner(k: Kit, w: number, end: -1 | 1, size: number, [sill, head]: Vec2, front: boolean) {
  const near = end * (w / 2 - size),
    far = end * (w / 2 - deep),
    gap: Vec2 = near < far ? [near, far] : [far, near]
  glaze(k, gap, [sill, head], -deep, {
    bars: front && head - sill < 5 ? [end > 0 ? 0.36 : 0.64] : [],
    bar: [0.08, 0.22, gold],
    sill: deep + 0.04,
  })
  if (front) k.box(far, (sill + head) / 2, -deep, 0.07, head - sill, 0.07, dark)
  // The side pane ends at a broad fin.
  else k.box(near + end * 0.07, (sill + head) / 2, -deep / 2 + 0.03, 0.12, head - sill, deep + 0.06, gold)
}
const openings = (from: number, count: number) =>
  Array.from({ length: count }, (_, i): Vec2 => [from + i * bay, from + i * bay + wide])

const model: BuildingDetail = {
  id: 'w45675956',
  name: '10 Station Road',
  view: [1049.9, 1014.6, 1053.4, 1033, 7],
  wall: brick,
  eaves: 15,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    walls(k, site, 15, (wall, base, i) => {
      const { w } = wall,
        l = -w / 2,
        r = w / 2
      k.box(0, 15, -0.12, w + 0.06, 0.07, 0.34, dark)
      if (i === 3) {
        // Front, from the east: a corner, nine openings and the west corner. The
        // last two openings give way to the portal on the lower floors.
        const holes = openings(l + 1.75 + pier, 9),
          p = holes[6][1],
          q = holes[8][1] + pier,
          left: Vec2 = [l, l + 1.75],
          right: Vec2 = [r - 1.75, r]
        rows.forEach((row, j) => {
          const part: Vec2 = j ? [l, r] : [l, p],
            open = j ? holes : holes.slice(0, 7)
          pierced(
            k,
            part,
            [seams[j], seams[j + 1]],
            row,
            j ? [left, ...open, right] : [left, ...open],
            deep,
            brick
          )
          for (const gap of open) window(k, gap, row, j + 1)
          corner(k, w, -1, 1.75, row, true)
          if (j) corner(k, w, 1, 1.75, row, true)
        })
        const open = holes.slice(0, 7)
        pierced(k, [l, p], [base, 4.4], ground, [left, ...open], 0.4, stone)
        for (const gap of open) window(k, gap, ground, 2, -0.4)
        corner(k, w, -1, 1.75, ground, true)

        const gap: Vec2 = [holes[7][0], holes[8][1]],
          middle = (gap[0] + gap[1]) / 2
        pierced(k, [p, q], [base, 7.95], [base, 7.2], [gap], 0.4, stone, 0.03)
        const foot = threshold(k, site, wall, middle)
        k.at(middle, foot, 0, 0, () => {
          const half = (gap[1] - gap[0]) / 2
          glaze(k, [-half, half], [0, 7.2 - foot], -0.4, { bars: [0.26, 0.74], rails: [0.33, 0.38, 0.55] })
          revolver(k, 0, -0.42, 1.2, 2.4, dark)
          for (const s of [-1, 1]) swingDoor(k, s * 1.95, -0.36, 1.1, 2.4)
        })
        // Brick turns over the tall corner window. The stone pier has a return.
        pierced(k, [q, r], [base, 7.95], [base, 7.45], [[q, r]], deep, brick)
        jamb(k, q, (base + 7.45) / 2, -deep / 2, deep, 7.45 - base, stone)
        corner(k, w, 1, r - q, [base, 7.45], true)
        k.box((q + r - deep) / 2, 4.1, -deep + 0.03, r - q - deep, 0.09, 0.05, dark)
        for (const x of [holes[1], holes[3], holes[5]].map(([a]) => a - pier / 2)) {
          uplight(k, x, 5.7)
          uplight(k, x, 3.1)
        }
        for (const [a] of holes.slice(7)) uplight(k, a - pier / 2, 9)
        for (const x of [p, q]) uplight(k, x + (x === p ? pier / 2 : -pier / 2), 3.1)
        return
      }
      if (i === 4) {
        // West side: the corner, two slots and the core. The wall behind it is hidden.
        const end = l + 8.4,
          slots: Vec2[] = [
            [l + 3.3, l + 4.15],
            [l + 5.9, l + 6.75],
          ],
          turn: Vec2 = [l, l + 1.9]
        rows.forEach((row, j) => {
          pierced(
            k,
            [j ? l : turn[1], end],
            [seams[j], seams[j + 1]],
            row,
            j ? [turn, ...slots] : slots,
            deep,
            brick
          )
          for (const gap of slots)
            glaze(k, gap, row, -deep, { bars: [0.4], bar: [0.08, 0.22, gold], sill: deep })
          if (j) corner(k, w, -1, 1.9, row, false)
        })
        pierced(k, [turn[1], end], [base, 4.4], ground, slots, 0.4, stone)
        for (const gap of slots) glaze(k, gap, ground, -0.4, { bars: [0.4], bar: [0.08, 0.3, gold] })
        pierced(k, turn, [base, 7.95], [base, 7.45], [turn], deep, brick)
        corner(k, w, -1, 1.9, [base, 7.45], false)
        k.box((end + r - 0.9) / 2, (18.6 + base) / 2, 0.95, r - 0.9 - end, 18.6 - base, 2.5, brick)
        k.box((end + r - 0.9) / 2, 18.63, 0.95, r - 0.84 - end, 0.08, 2.56, dark)
        pane(k, [r - 0.9, r], [base, 14.98], 0, brick)
        return
      }
      // The east side shares the front corner. The rear wings have plain bays.
      const side = i === 2,
        count = side ? 12 : Math.floor((w - pier) / bay),
        size = side ? 1.9 : 0,
        from = side ? r - size - pier - count * bay + pier : (pier - count * bay) / 2,
        holes = openings(from, count),
        end: Vec2[] = side ? [[r - size, r]] : []
      rows.forEach((row, j) => {
        pierced(k, [l, r], [seams[j], seams[j + 1]], row, [...holes, ...end], deep, brick)
        for (const gap of holes) window(k, gap, row, j + 1)
        if (side) corner(k, w, 1, size, row, false)
      })
      pierced(k, [l, r], [base, 4.4], ground, [...holes, ...end], 0.4, stone)
      for (const gap of holes) window(k, gap, ground, 2, -0.4)
      if (side) corner(k, w, 1, size, ground, false)
    })
    deck(k, site.points, 14.97, 'matte:#a5a49e')

    // White top floor behind a glass balustrade.
    const top = inside(site.points, 1.6)
    walls(
      k,
      site,
      18.5,
      ({ w }) => {
        const count = Math.floor((w - 1) / bay),
          holes = openings((pier - count * bay) / 2, count)
        pierced(k, [-w / 2, w / 2], [14.97, 18.5], [15.25, 17.75], holes, 0.2, white)
        for (const gap of holes) window(k, gap, [15.25, 17.75], 1, -0.2)
        k.box(0, 18.5, -0.1, w + 0.1, 0.08, 0.32, 'metal:#c9cbc9')
      },
      top
    )
    walls(k, site, 16, ({ w }) => {
      pane(k, [0.2 - w / 2, w / 2 - 0.2], [15, 16.05], -0.2, 'plateGlass:#b9cdd0')
      k.box(0, 16.07, -0.2, w - 0.3, 0.05, 0.05, 'metal:#c3c7c8')
    })
    deck(k, top, 18.48, 'matte:#b1b2ae')
    plantRoom(k, site, inside(site.points, 5), [18.48, 21.3], '#c4c6c4')
    return true
  },
}
export default model
