import type { HomeChange } from './homeTypes'

// Finishes and house types which Victoria Park, Garden Walk and Victoria Road
// share. The colours are those of the terraces further down the hill, so that
// the streets are drawn together.

export const red = 'brick:#a05b41',
  gault = 'gault:#a3916d',
  pale = 'gault:#b9a676',
  stone = 'render:#e6e1d5',
  white = 'painted:#ece8dc',
  cream = 'render:#e6ddc8'
/** Front doors: green, coal, wine, blue, sage, off-white. */
export const doors = ['#2f6a45', '#3a3d40', '#6f2f2c', '#2b3a55', '#94ab98', '#e8e5dc'] as const
export const victoria = 'w421621267'

/** Villa of Victoria Park, a change to `stoneBayRow`. Doors stand side by side within a pair. */
export const parkVilla: HomeChange = {
  screen: true,
  eaves: 5.6,
  ridge: 8.2,
  depth: 7.6,
  wall: gault,
  lintel: red,
  arch: 'segment',
  band: red,
  bandAt: [2.05, 3.5],
  bandHigh: 0.14,
  bandOn: 'front',
  dentil: red,
  cogged: 'eaves',
  heads: [2.5, 5],
  tall: [1.8, 1.6],
  panes: [1, 1],
  bay: { roundels: true, moulded: true, wide: 2.5, paint: '#e6e1d5', base: gault },
  upperWindows: [
    [0.19, 0.8, 1],
    [0.7, 1.1, 1],
  ],
  stackRows: 1,
  pots: 4,
  garden: 'wall',
  gardenWall: pale,
  divider: 'hedge',
  rear: false,
  outrigger: { two: 5, one: 3 },
}
