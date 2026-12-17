import type { Vec2 } from './index'

// The camera stands on the pavement at pos and looks at the public doorway.
// Keep the original node for visitors who drop a pin inside the building.
export function shop(
  id: string,
  node: string | null,
  name: string,
  address: string,
  pos: Vec2,
  view: Vec2,
  ...aliases: string[]
) {
  return { id, node, name, address, pos, view, pitch: 0.14, aliases: [address, ...aliases] }
}
