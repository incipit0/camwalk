import {
  benet,
  eight,
  elterholm,
  endHouse,
  larmor,
  marshall,
  sixteen,
  studio,
  willow,
} from '../ladyMargaretNorth'
import { house, type House } from '../ladyMargaretParts'
import type { Place } from '../placePainters'

// Sources and estimates are with the specifications in ladyMargaretNorth.ts.
const houses: Record<string, House> = {
  w152188682: elterholm,
  w130067986: endHouse,
  w151911583: marshall,
  w147318771: benet,
  w130068001: eight,
  w152188684: sixteen,
  w481937107: willow,
  w169837087: larmor,
  w148315466: studio,
}
export default {
  homes: Object.fromEntries(Object.entries(houses).map(([id, h]) => [id, (k, site) => house(k, site, h)])),
} satisfies Place
