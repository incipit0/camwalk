import type { Vec2 } from '../../geo'
import {
  apron,
  doorway,
  downpipe,
  elevation,
  gutter,
  mainRange,
  masonry,
  opening,
  render,
  sash,
  slate,
  type Opening,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// The white house behind 88 Mill Road. N Chadwick's view of the Salvation Army
// front, 28 July 2023, catches its rendered gable with one window to each
// floor. Its number is unknown. The Tenison Road front was not photographed.
// https://www.geograph.org.uk/photo/7873653
const eaves = 6,
  ridge = 8.2
const model: BuildingDetail = {
  id: 'w134708384',
  name: 'White house behind 88 Mill Road',
  partOf: 'w134951138',
  view: [1311.55, 445.8, 1318.05, 448.5, 3.2],
  wall: render,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    const [a, b]: Vec2[] = [p[2], p[3]]
    const main: Quad = [a, b, p[0], p[1]]
    const plain = (o: Opening, lights: 1 | 2 = 1) => sash(k, o, lights, { head: 0, sill: '#dedbd2' })
    const gable = [opening(0.7, 1.0, 0.85, 2.35, 0.1), opening(0.7, 1.0, 3.75, 5.05, 0.1)]
    const verge = (w: number) => {
      const rise = ridge - eaves
      for (const s of [-1, 1])
        k.box(
          (s * w) / 4,
          eaves + rise / 2 - 0.03,
          0.03,
          Math.hypot(w / 2, rise) + 0.06,
          0.16,
          0.08,
          '#2d2f31',
          0,
          0,
          -s * Math.atan2(rise, w / 2)
        )
    }
    mainRange(k, site, main, {
      eaves,
      ridge,
      wall: render,
      crest: '#6b6664',
      lining: '#cbc8be',
      rear: [opening(-2.2, 0.9, 3.75, 5.05, 0.1), opening(2.2, 0.9, 3.75, 5.05, 0.1)],
      right: {
        holes: gable,
        paint: (w) => {
          for (const o of gable) plain(o)
          verge(w)
        },
      },
      left: { paint: verge },
    })
    elevation(k, site, a, b, (w, base) => {
      const door = opening(0.6, 0.94, 0.03, 2.3, 0.12)
      const holes = [
        opening(-2.4, 1.05, 0.85, 2.35, 0.1),
        opening(-2.4, 1.05, 3.75, 5.05, 0.1),
        opening(2.6, 1.05, 3.75, 5.05, 0.1),
      ]
      masonry(k, w, base, eaves, render, [door, ...holes], '#cbc8be')
      for (const o of holes) plain(o)
      doorway(k, door.x, door.w, 2.3, '#e6e4dc', {
        leaf: '#3c4b52',
        solid: true,
        transom: 2.06,
        z: -0.08,
        glass: 'glass:#59646b',
      })
      gutter(k, w, eaves - 0.03)
      downpipe(k, w / 2 - 0.15, eaves - 0.03, 0)
      k.box(0, 0.1, 0.01, w, 0.32, 0.03, '#8d8b84')
    })
    apron(k, site, a, b, 'w143954797')
    return true
  },
}
export default model
