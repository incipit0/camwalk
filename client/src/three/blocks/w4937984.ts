import { terrain, type Kit } from '../kit'
import { walls } from '../regional/placeParts'
import { hole, level, pierced, quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Herrick House, Arup Associates (Philip Dowson), about 1968 to 1972. Sources
// differ on the date. Plan from OpenStreetMap, height from 1 m lidar of
// December 2019. Paired columns, pale panels with three slits, projecting windows
// and brick paving follow the view of 8 April 2000:
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080655.html
// The sculptor's picture of "Twelve" shows the same front across the lawn from
// it, so the panelled front is the east one:
// https://jonathanclarke.co.uk/portfolio-item/twelve-trinity-hall-cambridge-2006-aluminium-1-5-x-6-0m/
// The other three fronts are estimated from Boulton House, of the same type:
// https://www.cambridge2000.com/cambridge2000/html/0004/P4080654.html
const concrete = 'matte:#c4c1b5',
  post = 'matte:#b9b6ab',
  panel = 'matte:#d0c7af',
  metal = 'metal:#8b8d8a',
  dark = 'matte:#4a4d4c'
const top = 8.4,
  storey = 2.66,
  foot = 0.34

/** Metal box window that stands out from the frame, over a concrete sill. */
function boxWindow(k: Kit, x: number, y: number, w: number, blind: number) {
  const h = 1.95,
    out = 0.42
  k.box(x, y - 0.07, 0.24, w + 0.06, 0.2, 0.5, post)
  quad(k, x - w / 2, x + w / 2, y, y + h, out - 0.03, 'glass:#4c5a60')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2), y + h / 2, out / 2, 0.05, h, out, metal)
    // Curtains drawn back behind the glass
    quad(
      k,
      ...((s < 0 ? [x - w / 2, x - w / 2 + 0.34 + blind] : [x + w / 2 - 0.34, x + w / 2]) as [number, number]),
      y + 0.08,
      y + h - 0.05,
      out - 0.024,
      'matte:#cfccc0'
    )
  }
  k.box(x, y + h, out / 2, w + 0.05, 0.05, out + 0.03, metal)
  k.box(x, y + 0.03, out - 0.02, w, 0.06, 0.05, metal)
  k.box(x + w * 0.24, y + h / 2, out - 0.01, 0.05, h, 0.04, metal)
}

const model: BuildingDetail = {
  id: 'w4937984',
  name: 'Herrick House, Trinity Hall',
  view: [-899.5, -1277.5, -918.25, -1277.35, 4],
  wall: concrete,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    walls(k, site, top, ({ w }, base, i) => {
      const bay = (w - 0.72) / 4,
        wide = bay - 0.86
      const garden = i === 1,
        north = i === 2
      const bays = [0, 1, 2, 3].map((j) => ({ x: (j - 1.5) * bay, blank: garden && (j === 1 || j === 2) }))
      // The garden path ends at a level door on the north side.
      const door = north ? hole(bay / 2 - 0.2, 2, 0.02, 2.58, 0.5) : undefined
      // The storeys start above a dark, recessed foot.
      quad(k, -w / 2, door?.l ?? w / 2, base, foot, -0.25, dark)
      if (door) quad(k, door.r, w / 2, base, foot, -0.25, dark)
      const slits = bays
        .filter((b) => b.blank)
        .flatMap(({ x }) =>
          [0, 1, 2].flatMap((f) =>
            [-1, 0, 1].map((s) => hole(x + s * 0.3, 0.1, foot + f * storey + 0.98, 0.72, 0.16))
          )
        )
      pierced(k, [-w / 2, w / 2], [foot, top], [...slits, ...(door ? [door] : [])], concrete)
      for (const h of slits) quad(k, h.l, h.r, h.y, h.Y, -0.15, 'matte:#34393b')
      for (const { x, blank } of bays)
        for (let f = 0; f < 3; f++) {
          const y = foot + f * storey
          if (door && !f && Math.abs(x - bay / 2) < 0.1) continue
          if (!blank) {
            boxWindow(k, x, y + 0.36, wide, ((f * 5 + i * 3 + Math.round(x)) % 3) * 0.16)
            continue
          }
          // A pale square cast panel, with its edge proud of the frame
          const [l, r, b, t] = [x - 1.18, x + 1.18, y + 0.14, y + 2.36]
          const cuts = slits
            .filter((h) => h.l > l && h.r < r && h.y > b && h.Y < t)
            .map((h) => ({ ...h, deep: 0.05 }))
          k.at(0, 0, 0.05, 0, () => pierced(k, [l, r], [b, t], cuts, panel))
          for (const s of [-1, 1]) {
            k.box(x + s * 1.2, (b + t) / 2, 0.03, 0.04, t - b + 0.08, 0.06, metal)
            k.box(x, (b + t) / 2 + s * (t - b + 0.04) * 0.5, 0.03, 2.44, 0.04, 0.06, metal)
          }
        }
      // Cast joints at each floor, then the paired columns, which rise past the parapet.
      for (let f = 1; f < 3; f++)
        quad(k, -w / 2, w / 2, foot + f * storey, foot + f * storey + 0.03, 0.006, post)
      for (let j = 0; j < 5; j++)
        for (const s of [-1, 1])
          k.box((j - 2) * bay + s * 0.23, (top + 0.5 + base) / 2, 0.15, 0.2, top + 0.5 - base, 0.34, post)
      if (!door) return
      quad(k, door.l, door.r, door.y, door.Y, -0.5, 'glass:#39454a')
      const mid = (door.l + door.r) / 2
      for (const s of [-1, 0, 1]) k.box(mid + s * 0.96, 1.31, -0.46, s ? 0.08 : 0.12, 2.58, 0.06, dark)
      for (const y of [0.1, 2.14, 2.56]) k.box(mid, y, -0.46, 2, 0.08, 0.06, dark)
      for (const s of [-1, 1]) k.box(mid + s * 0.12, 1.1, -0.41, 0.03, 0.5, 0.05, metal)
      k.box(bay / 2, 2.72, 0.5, 2.5, 0.16, 1.1, concrete)
    })
    level(k, site.points, top - 0.25, 'matte:#77787a')
    // The inside of the parapet, seen from above
    walls(
      k,
      site,
      top,
      ({ w }) => {
        quad(k, -w / 2 + 0.2, w / 2 - 0.2, top - 0.25, top, 0.2, concrete)
        k.box(0, top + 0.02, 0.1, w, 0.05, 0.24, post)
      },
      [...site.points].reverse()
    )
    if (k.scope !== 'district') return true
    terrain(k, () =>
      walls(k, site, 0, ({ w }) =>
        k.convexGround(
          [
            [-w / 2 - 1.6, 1.6],
            [w / 2 + 1.6, 1.6],
            [w / 2, 0],
            [-w / 2, 0],
          ],
          -0.03,
          'pavers:#b0705a'
        )
      )
    )
    return true
  },
}
export default model
