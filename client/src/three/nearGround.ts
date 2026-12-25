import type { World } from '@dimforge/rapier3d-compat'

// Some of the fixed city becomes solid when somebody comes near it. The motor and the
// probes for a landing name their place first, and the city adds what stands around it.
const grounds = new WeakMap<World, (x: number, z: number) => void>()

export const addNearGround = (world: World, add: (x: number, z: number) => void) => grounds.set(world, add)
export const nearGround = (world: World, x: number, z: number) => grounds.get(world)?.(x, z)
