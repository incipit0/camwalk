import type { Vec2 } from '../../../geo'
import { block, face, onSide } from '../judgeParts'
import { bays, chimney, elevation, volume, white, wing, type Light, type Side, type Skin } from '../leysParts'
import type { Place } from '../placePainters'
import { garageDoor, houseDoor } from '../placeParts'

// Headmaster's House of the Leys School, with the garages and the long store near
// the sports ground. The house is a villa of about 1815 to 1820, listed Grade II.
// A photograph on Wikimedia Commons since November 2005 shows its garden side:
// pale gault brick, two storeys of sashes, wide eaves and a low slate roof. The 1
// m survey gives the roof and the lower north wing. The porch, the other sides and
// both outbuildings are estimates, as no photograph of them was found.
// https://capturingcambridge.org/centre/trumpington-street/the-leys-school/
// https://commons.wikimedia.org/wiki/File:The_Leys_School,_Cambridge.JPG
const gault: Skin = { wall: 'stock:#dbe0e4', dress: 'portland:#e0d6c3', bars: white },
  slates = 'slate:#7f868d'
const sash = (y: number, h: number, at: number | number[]): Light => ({
  y,
  h,
  w: 1.15,
  at,
  sash: [3, 4],
  plain: true,
})
const two = (at: number | number[]): Side => ({ rows: [sash(0.75, 2.15, at), sash(4.75, 1.8, at)] })

export default {
  homes: {
    w138144349(k, site) {
      const p = site.points
      // The main walls rise to one hipped roof with wide eaves.
      volume(
        k,
        site,
        [p[16], p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[14], p[15]],
        7.88,
        [
          { rows: [sash(0.75, 2.15, [1.75]), sash(4.75, 1.8, [1.75])] },
          { rows: [sash(0.75, 2.15, [1.4]), sash(4.75, 1.8, [1.4])] },
          {},
          two(3),
          two(3),
          {},
          {
            paint(w) {
              houseDoor(k, w / 2, 0.1, '#23352f', white)
              for (const x of [0.35, w - 0.35]) k.cyl(x, 1.45, 1.5, 0.13, 0.15, 2.9, white, 12)
              block(k, [0.05, w - 0.05], [2.9, 3.3], [0, 1.75], white, 'flrtu')
            },
          },
          {},
          two(3),
          5,
          two([1.9]),
          two(6),
        ],
        gault,
        { cap: white, parapet: 0 }
      )
      // The upper floor runs across the recess of the porch.
      onSide(k, p[4], p[7], (w) => {
        elevation(k, [0, w], [3.4, 7.88], [sash(4.75, 1.8, [w / 2])], gault)
        const under: [number, number, number][] = [
          [0, 3.4, -2.1],
          [w, 3.4, -2.1],
          [w, 3.4, 0],
          [0, 3.4, 0],
        ]
        face(k, under, white)
      })
      const at: [Vec2, Vec2, Vec2, Vec2] = [
        [225.7, 846.7],
        [241.2, 846.7],
        [241.9, 827.4],
        [226.3, 827],
      ]
      wing(k, site, {
        at,
        eaves: 8.05,
        ridge: 10.1,
        along: 1,
        skin: gault,
        sides: [null, null, null, null],
        roof: { finish: slates, hips: [7, 7], over: 0.5, gutter: white },
      })
      onSide(k, at[0], at[1], () => {
        chimney(k, 4.4, -6, [9, 11.8], gault.wall, 4, 0.7)
        chimney(k, 11, -12.5, [9, 11.8], gault.wall, 4, 0.7)
      })
      const low = (at: number): Side => ({ rows: [sash(0.8, 1.6, at), sash(3.3, 1.3, at)] })
      wing(k, site, {
        at: [p[14], p[9], p[10], p[11]],
        eaves: 5.2,
        ridge: 7,
        along: 1,
        skin: gault,
        sides: [null, low(3), low(3), low(3)],
        roof: { finish: slates, cope: false, over: 0.25 },
      })
    },
    w226729318(k, site) {
      const p = site.points
      wing(k, site, {
        at: [p[0], p[1], p[2], p[3]],
        eaves: 2.45,
        ridge: 3.9,
        along: 1,
        skin: { wall: 'brick:#b39384', dress: white },
        sides: [
          {},
          {
            paint(w) {
              for (const x of bays(0.3, w - 0.3, 5)) garageDoor(k, x, 0.05, 2.3, '#5d6f73')
            },
          },
          {},
          {},
        ],
        roof: { finish: 'slate:#8d959d', cope: false, over: 0.2 },
      })
    },
    w226699756(k, site) {
      const p = site.points
      wing(k, site, {
        at: [p[0], p[1], p[2], p[3]],
        eaves: 2.6,
        ridge: 3.8,
        skin: { wall: 'stock:#f0d9a8', dress: white },
        sides: [
          {
            paint(w) {
              for (const x of bays(1, w - 1, 6)) garageDoor(k, x, 0.05, 2.6, '#3f5347')
            },
          },
          {},
          { rows: [{ y: 1.3, h: 0.8, w: 1.6, at: 8, lights: 2, plain: true, bars: white }] },
          {},
        ],
        roof: { finish: 'metal:#8f979c', cope: false, over: 0.25 },
      })
    },
  },
} satisfies Place
