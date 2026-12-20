import { useEffect, useMemo, useState } from 'react'
import { RigidBody, CuboidCollider, BallCollider } from '@react-three/rapier'
import { anchorSlots, dock, marketStalls, type Item, type Pose } from '@camwalk/shared'
import type { Connection } from '../App'
import { Model } from './Model'
import { MarketLights } from './MarketLights'
import { bicycle, bikeRacks } from './furniture'
import type { Kit } from './kit'
import { present, dispose } from './Characters'
import { target } from './layout'
import { chairs, cafe } from './CitySurface'
import { walkHeight } from './walkHeight'

export const marketTargets = [
  ...chairs.map((seat) => ({
    ...target('seat', 'Sit at the café', seat.x, 0.62, seat.z, 0.82, 1.24, 0.82, 3.5),
    seat,
  })),
  // The service window includes the sign and vendor. Only the aisle side
  // can trigger an order, even where stalls share a roof back to back.
  ...marketStalls.map((stall) => ({
    ...target('order', 'Order · ' + stall.name, stall.x, 1.22, stall.z, 1.32, 2.2, 2.98, 3.55),
    stall,
  })),
]
const iron = 'metal:#373d3b',
  wood = '#8d5b37'
function streetFurniture(k: Kit) {
  for (const [x, z] of cafe)
    k.at(x, walkHeight(x, z), z, 0, () => {
      k.cyl(0, 0.75, 0, 0.55, 0.54, 0.074, wood, 32)
      k.cyl(0, 0.37, 0, 0.064, 0.092, 0.72, iron)
      k.cyl(0, 0.044, 0, 0.32, 0.37, 0.088, iron)
      k.cyl(0, 0.896, 0, 0.067, 0.108, 0.22, '#467679')
      for (let i = 0; i < 7; i++) {
        const x = 0.093 * Math.sin(i * 4),
          z = 0.088 * Math.cos(i * 4)
        k.rod(0, 0.99, 0, x, 1.21, z, 0.008, '#476834')
        k.ball(x, 1.21, z, 0.045, 0.052, 0.058, i % 2 ? '#ecceb8' : '#b44141')
      }
    })
  for (const s of chairs)
    k.at(s.x, walkHeight(s.x, s.z), s.z, s.yaw, () => {
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) k.rod(a * 0.22, 0, b * 0.23, a * 0.18, 0.48, b * 0.18, 0.025, iron)
        k.rod(a * 0.18, 0.46, 0.18, a * 0.21, 1.04, 0.256, 0.025, iron)
      }
      for (let i = 0; i < 5; i++) k.box(0, 0.47, (2 - i) * 0.093, 0.48, 0.035, 0.086, wood)
      for (const y of [0.84, 0.96]) k.box(0, y, 0.245, 0.486, 0.09, 0.032, wood, -0.15)
    })
  // Moorings use the water datum even where the bank slopes away.
  k.at(dock.x, 0, dock.z, dock.yaw, () => {
    const { left, corner, right, edge, apron, height } = dock
    // The landing at the foot of the steps extends towards Laundress Lane.
    for (const [a, b, back] of [
      [left, corner, -edge],
      [corner, right, apron],
    ]) {
      const n = Math.ceil((b - a) / 0.284),
        pitch = (b - a) / n
      for (let i = 0; i < n; i++)
        k.box(
          a + (i + 0.5) * pitch,
          height / 2,
          (edge + back) / 2,
          pitch - 0.009,
          height,
          edge - back,
          i % 3 === 0 ? '#8a6544' : '#a47953'
        )
    }
    const stops = [left + 0.18, corner, ...anchorSlots.map((u) => u + 0.815)]
    for (const x of stops) {
      k.cyl(x, 0.29, edge - 0.1, 0.082, 0.087, 0.82, wood)
      k.cyl(x, 0.65, edge - 0.1, 0.087, 0.087, 0.11, '#eae1d0')
    }
    for (const slot of anchorSlots) k.box(slot, height - 0.018, edge - 0.055, 1.34, 0.045, 0.11, '#efbd61')
    k.rod(stops[0], 0.67, edge - 0.1, corner, 0.67, edge - 0.1, 0.04, iron)
    k.rod(stops[0], 0.67, edge - 0.1, stops[0], 0.67, -edge, 0.034, iron)
    k.rod(stops[0], 0.67, -edge, stops[0], 0, -edge, 0.029, iron)
    k.rod(right - 0.085, 0.67, edge - 0.1, right - 0.085, 0.67, apron, 0.034, iron)
    k.rod(right - 0.085, 0.67, apron, right - 0.085, 0, apron, 0.029, iron)
  })
}
function crate(k: Kit) {
  // Stacked moulded produce boxes beside the trading pitches.
  for (const j of [-1, 1]) {
    const y = j * 0.158
    const c = j < 0 ? '#204c39' : '#316646'
    k.box(0, y - 0.135, 0, 0.692, 0.03, 0.65, c)
    for (const s of [-1, 1]) {
      for (const h of [-0.092, 0.012, 0.109]) {
        k.box(0, y + h, 0.315 * s, 0.7, 0.063, 0.028, c)
        k.box(s * 0.335, y + h, 0, 0.028, 0.063, 0.62, c)
      }
      for (const t of [-1, 1]) k.box(s * 0.322, y, t * 0.308, 0.062, 0.312, 0.062, c)
    }
  }
}
function spillBike(k: Kit) {
  bicycle(k, '#234a59', true)
}
const looseBikes = bikeRacks.map(([x, z, , yaw]) => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [x - 0.19 * c + 0.075 * s, z + 0.19 * s + 0.075 * c, yaw]
})

export function MarketLife() {
  return (
    <>
      <MarketLights />
      <Model paint={streetFurniture} />
      {looseBikes.map(([x, z, yaw]) => (
        <RigidBody
          key={z}
          position={[x, walkHeight(x, z) + 0.02, z]}
          rotation={[0, yaw, 0]}
          enabledRotations={[false, true, false]}
          linearDamping={2.3}
          angularDamping={3}
          colliders={false}
        >
          <CuboidCollider position={[0, 0.51, 0]} args={[0.177, 0.51, 0.842]} mass={16} />
          <Model paint={spillBike} />
        </RigidBody>
      ))}
      {[
        [90, -151],
        [89.16, -151],
        [90, -152],
        [121, -126],
        [122, -126],
      ].map(([x, z]) => (
        <RigidBody
          key={x + ',' + z}
          colliders={false}
          position={[x, walkHeight(x, z) + 0.36, z]}
          linearDamping={1.4}
          angularDamping={1.3}
        >
          <CuboidCollider args={[0.37, 0.33, 0.37]} mass={10} />
          <Model paint={crate} />
        </RigidBody>
      ))}
    </>
  )
}

type Drop = { id: string; item: Item; origin: Pose }
function Dropped({ item, origin: p }: Drop) {
  const gift = useMemo(() => present(item), [item])
  useEffect(() => () => dispose(gift.prop), [gift])
  const velocity = useMemo(() => ({ x: -Math.sin(p.yaw) * 1.42, y: 0.62, z: -Math.cos(p.yaw) * 1.42 }), [p])
  return (
    <RigidBody
      colliders={false}
      ccd
      position={[p.x + velocity.x * 0.53, p.y + 1.12, p.z + velocity.z * 0.53]}
      linearVelocity={[velocity.x, velocity.y, velocity.z]}
      angularDamping={2.5}
      linearDamping={1.6}
    >
      <BallCollider args={[gift.long ? 0.18 : 0.108]} position={[0, 0.05, 0]} mass={0.35} restitution={0.22} />
      <primitive object={gift.prop} />
    </RigidBody>
  )
}
export function DroppedItems({ socket }: { socket: Connection }) {
  const [drops, set] = useState<Drop[]>([])
  useEffect(() => {
    function dropped(id: string, item: Item, origin: Pose) {
      set((prev) => [...prev.slice(-11), { id, item, origin }])
    }
    socket.on('dropped', dropped)
    return () => {
      socket.off('dropped', dropped)
    }
  }, [socket])
  return (
    <>
      {drops.map((d) => (
        <Dropped key={d.id} {...d} />
      ))}
    </>
  )
}
