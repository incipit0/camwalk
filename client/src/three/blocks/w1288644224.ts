import { house } from '../GreenBend'
import type { BuildingDetail } from './types'

// Gonville & Caius houses, identified as residential in the property register.
// https://www.cai.cam.ac.uk/sites/default/files/College%20Properties.pdf
// The sash/door positions are estimated from the inventory and street photo in GreenBend.
export default {
  id: 'w1288644224',
  name: '26–27 Green Street',
  aliases: ['26 Green Street', '27 Green Street', 'Caius lodgings 26-27'],
  view: [89.24, -285.01, 91.7, -280.49, 2.55],
  wall: 'stock:#998e7e',
  facade(k, { w, h, z, yaw }) {
    if (Math.cos(yaw) > -0.83 || z > -277) return false
    house(k, w, h, true)
    return true
  },
} satisfies BuildingDetail
