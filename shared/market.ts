import type { Item, Pose } from './index'
import { terrainHeight } from './terrain'

export type MarketDish = Item & { id: string }

const menus = {
  juice: [
    { id: 'orange', itemName: 'Orange juice', emoji: '🍊', description: 'Freshly pressed, with a little pulp' },
    { id: 'apple', itemName: 'Apple juice', emoji: '🍏', description: 'Cloudy, crisp and tart' },
  ],
  bakery: [
    { id: 'bun', itemName: 'Chelsea bun', emoji: '🥮', description: 'A sticky spiral of currants and spice' },
    {
      id: 'croissant',
      itemName: 'Chocolate croissant',
      emoji: '🥐',
      description: 'Buttery layers with a dark chocolate centre',
    },
  ],
  coffee: [
    { id: 'coffee', itemName: 'Flat white', emoji: '☕', description: 'Double espresso and silky milk' },
    { id: 'tea', itemName: 'Tea', emoji: '🫖', description: 'English breakfast with a splash of milk' },
  ],
  wraps: [
    {
      id: 'falafel',
      itemName: 'Falafel wrap',
      emoji: '🌯',
      description: 'Chickpea fritters, pickles and tahini',
    },
    {
      id: 'halloumi',
      itemName: 'Halloumi wrap',
      emoji: '🌯',
      description: 'Grilled halloumi, mint and tomato',
    },
  ],
  grill: [
    { id: 'cheese', itemName: 'Cheeseburger', emoji: '🍔', description: 'Beef, melted cheddar and pickles' },
    { id: 'bean', itemName: 'Bean burger', emoji: '🍔', description: 'Spiced bean patty with crunchy slaw' },
  ],
}

export type MarketStall = {
  id: number
  x: number
  z: number
  yaw: number
  name: string
  kind: keyof typeof menus
  dishes: readonly MarketDish[]
}

function stall(
  id: number,
  x: number,
  z: number,
  yaw: number,
  kind: MarketStall['kind'],
  name: string
): MarketStall {
  return { id, x, z, yaw, kind, name, dishes: menus[kind] }
}

// Midpoints and outward normals of the mapped eaves in Stalls.counters.
// Menus and trading pitches are for the game. Keep geography off the server.
export const marketStalls = [
  stall(0, 90.62, -168.75, -1.457, 'juice', 'Fresh Juice'),
  stall(6, 91.63, -159.88, -1.457, 'bakery', 'Market Bakery'),
  stall(16, 95.41, -136.93, -1.446, 'wraps', 'Falafel Wraps'),
  stall(20, 96.14, -131.08, -1.446, 'coffee', 'Coffee & Tea'),
  stall(33, 100.68, -146.58, -1.443, 'bakery', 'Market Bakery'),
  stall(83, 121.17, -133.97, -1.439, 'juice', 'Coe’s Fruit & Juice'),
  stall(89, 127.81, -143.51, 1.702, 'grill', 'Market Grill'),
  stall(107, 124.45, -170.66, 1.682, 'coffee', 'Coffee & Tea'),
]

export function marketItem(stallId: number, dishId: string): Item | undefined {
  const dish = marketStalls.find((s) => s.id === stallId)?.dishes.find((d) => d.id === dishId)
  if (!dish) return
  const { itemName, emoji, description } = dish
  return { itemName, emoji, description, servings: 3 }
}

export function canOrderMarket(p: Pose, stallId: number) {
  const counter = marketStalls.find((s) => s.id === stallId)
  if (!counter || p.seated || p.punt) return false
  const dx = p.x - counter.x,
    dz = p.z - counter.z
  const c = Math.cos(counter.yaw),
    s = Math.sin(counter.yaw)
  const front = dx * s + dz * c
  return (
    front >= 0 &&
    front <= 2.85 &&
    Math.abs(dx * c - dz * s) <= 1.65 &&
    Math.abs(p.y - terrainHeight(p.x, p.z)) <= 0.22
  )
}
