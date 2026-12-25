import type { Feature } from '../../../geo'
import type { Kit } from '../../kit'
import { brick, brickWall, maisonettes, storey, white, type Opening } from '../bermudaParts'
import { on, pane, shelf } from '../groveParts'
import type { Place } from '../placePainters'

// Council flats and maisonettes at the west end of Bermuda Road and Bermuda Terrace.
// Gibbons House, which a lane runs through, is in streets/w4076032.
//
// Measured: eaves, ridges and the steps of each cross section, from the Environment
// Agency 1 m height survey flown on 11 December 2019. St David's and Spencer House have
// three storeys, with terraces over a deeper ground floor towards the cemetery and a
// deck at first-floor level behind. Daniels House has four, with the terrace below the top
// storey, a deck two floors up and a low part in front of it.
// Address lists give Spencer House 8 homes and Gibbons House 10, which makes bays of
// 5.95 m with two homes each.
//
// Seen: tan brick cross walls, a white top storey with window bands, the raked terrace
// walls, white floor bands and the iron arch with the name of Spencer House, from the
// west, onthemarket.com/details/14898778 (undated). A terrace with white bricks inside
// and three tall lights: rightmove.co.uk/properties/167478467 (undated). Brown brick and
// white bands on Burgess House, which is of the same estate:
// geograph.org.uk/photo/842986 (June 2008).
//
// Estimates: every opening on the ground floor and on the deck sides, doors, parapets of
// the decks, how one gets up to them, and the garden of Spencer House.
const iron = 'metal:#6f7678'

function davids(k: Kit, site: Feature) {
  maisonettes(k, site, 3, {
    bays: 12,
    front: 0,
    main: [2.4, 9.6],
    low: 1,
    floors: 3,
    eaves: 8.45,
    ridge: 9.4,
    deck: [10.9, 1],
  })
}

function spencer(k: Kit, site: Feature) {
  maisonettes(k, site, 3, {
    bays: 4,
    front: 2.8,
    main: [5.4, 13.4],
    low: 1,
    floors: 3,
    eaves: 8.45,
    ridge: 9.4,
    deck: [15, 1],
  })
  on(k, site.points[3], site.points[0], (w) => {
    // Lawn and a clipped hedge inside the outline, which takes in the front garden.
    shelf(k, 0, w, 0.0, -2.8, 0, 'grass:#8fa65f')
    k.box(w / 2, 0.45, -0.35, w, 1.1, 0.6, 'grass:#50763c')
    // Iron arch over the way in, between the end cottage and the gable.
    k.at(-0.72, 0, -2.6, 0, () => {
      const r = 0.68,
        spring = 1.75
      for (const s of [-1, 1])
        for (const x of [r, r + 0.24]) k.box(s * (x - 0.12), spring / 2, 0, 0.04, spring, 0.04, iron)
      for (const wide of [r - 0.12, r + 0.12])
        for (let i = 0; i < 10; i++) {
          const [a, c] = [i, i + 1].map((j) => (j * Math.PI) / 10)
          k.rod(
            wide * Math.cos(a),
            spring + wide * Math.sin(a),
            0,
            wide * Math.cos(c),
            spring + wide * Math.sin(c),
            0,
            0.02,
            iron,
            4
          )
        }
      k.sign(0, spring + r + 0.24, 0.02, 1.3, 0.2, 'SPENCER HOUSE', 'transparent', '#2c3032')
    })
  })
}

function daniels(k: Kit, site: Feature) {
  maisonettes(k, site, 3, {
    bays: 6,
    front: 0,
    main: [1.8, 9.8],
    low: 3,
    floors: 4,
    eaves: 11.2,
    ridge: 12.4,
    deck: [11.2, 2],
  })
  // The low part towards the court, with stores under a second deck.
  const p = site.points,
    coping = 'metal:#3b3b3a'
  on(k, p[3], p[4], (w) => {
    shelf(k, 0, w, storey + 0.03, -13.9, -9.8, 'matte:#6b6e70')
    shelf(k, 5.4, w, storey + 0.03, -17.8, -13.9, 'matte:#6b6e70')
  })
  for (const i of [0, 1, 5])
    on(k, p[i], p[(i + 1) % 6], (w) => {
      const stores = Array.from({ length: i === 5 ? 6 : 0 }, (_, j): Opening[] => [
        { x: (j + 0.3) * 5.05, w: 0.9, y: 0, h: 2.1, door: j % 2 ? '#4a4d52' : '#3d5a45' },
        { x: (j + 0.72) * 5.05, w: 1.5, y: 1.35, h: 0.75, lights: 2 },
      ])
      brickWall(k, w, -0.4, storey, stores.flat())
      k.box(w / 2, storey - 0.12, 0, w + 0.03, 0.3, 0.08, white)
      pane(k, 0, w, storey, storey + 0.8, 0, brick)
      k.at(w, 0, -0.2, Math.PI, () => pane(k, 0, w, storey, storey + 0.8, 0, white))
      k.box(w / 2, storey + 0.83, -0.1, w + 0.04, 0.07, 0.28, coping)
    })
}

export default {
  homes: { w136633806: davids, w136633808: spencer, w136643134: daniels },
} satisfies Place
