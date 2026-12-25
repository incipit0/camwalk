import { house, type House } from '../ladyMargaretParts'
import {
  climbing,
  court,
  crowned,
  fifteen,
  nine,
  seven,
  shallow,
  square,
  third,
  yard,
} from '../ladyMargaretSouth'
import type { Place } from '../placePainters'

// Sources and estimates are with the specifications in ladyMargaretSouth.ts.
const houses: Record<string, House> = {
  w169842514: third,
  w169842513: seven,
  w169842495: nine,
  w169842510: fifteen,
  w169842490: shallow,
  w175103918: court,
  w169842494: square,
  w169842489: climbing,
  w175103921: crowned,
  w175103911: yard,
}
export default {
  homes: Object.fromEntries(Object.entries(houses).map(([id, h]) => [id, (k, site) => house(k, site, h)])),
} satisfies Place
