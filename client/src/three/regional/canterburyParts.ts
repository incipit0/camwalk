import type { Bay, Finish, HomeChange } from './homeTypes'

// Finishes shared by Canterbury Street, North Street, Benson Place and the south
// end of Histon Road. Plain data, because navigation reads the street files too.

/** Yellow gault of about 1890, the browner gault of the older rows, and modern mottled buff. */
export const yellow: Finish = 'gault:#b7a06c'
export const brown: Finish = 'gault:#94846a'
export const buff: Finish = 'gault:#bd9a6c'
export const white: Finish = 'painted:#ebe9e2'
export const cream: Finish = 'painted:#e6dec6'
export const stone: Finish = 'render:#e4ded0'
export const red: Finish = 'brick:#9c5540'
export const doors: `#${string}`[] = ['#26282b', '#2d4a63', '#7a2f2b', '#33463d', '#d8d6cd', '#8aa4b8']
export const histon = 'w42871027'

/** Houses of the older rows: round stone head over the door, painted heads over the windows. */
export const archedDoor: HomeChange = {
  wall: brown,
  lintel: stone,
  arch: 'flat',
  porch: 'round',
  keystone: true,
  panes: [2, 1],
}

/** Canted bay with a row of sunk discs on its parapet, as at the corner of Benson Street. */
export const discBay: Bay = {
  shape: 'canted',
  storeys: 1,
  wide: 2.3,
  out: 0.62,
  top: 'parapet',
  lights: 1,
  paint: '#eceae3',
  roundels: true,
}
