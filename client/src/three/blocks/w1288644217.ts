import { house } from '../GreenBend'
import type { BuildingDetail } from './types'

// Gonville & Caius houses, identified as residential in the property register.
// https://www.cai.cam.ac.uk/sites/default/files/College%20Properties.pdf
// The sash/door positions are estimated from the inventory and street photo in GreenBend.
export default {
  id: 'w1288644217',
  name: '25 Green Street',
  aliases: ['Caius lodgings 25'],
  view: [81.71, -280.88, 83.8, -276.11, 2.47],
  wall: 'stock:#a69a85',
  facade(k, { w, h, z, yaw }) {
    if (Math.cos(yaw) > -0.83 || z > -273) return false
    house(k, w, h, false)
    return true
  },
} satisfies BuildingDetail
