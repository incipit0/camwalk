import { useEffect, useMemo, useRef, useState } from 'react'
import {
  RigidBody,
  CuboidCollider,
  BallCollider,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from '@react-three/rapier'
import type { Item, Pose } from '@camwalk/shared'
import type { Connection } from '../App'
import { Model } from './Model'
import { bicycle } from './furniture'
import type { Kit } from './kit'
import { present, dispose } from './Characters'
import { target } from './layout'
import { punt } from './Bridges'
import { chairs, cafe, dock } from './CitySurface'

export const marketTargets = chairs.map((seat) => ({
  ...target('seat', 'Sit at the café', seat.x, 0.62, seat.z, 0.82, 1.24, 0.82, 3.5),
  seat,
}))
const iron = 'metal:#373d3b',
  wood = '#8d5b37'
function streetFurniture(k: Kit) {
  for (const [x, z] of cafe)
    k.at(x, 0, z, 0, () => {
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
    k.at(s.x, 0, s.z, s.yaw, () => {
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) k.rod(a * 0.22, 0, b * 0.23, a * 0.18, 0.48, b * 0.18, 0.025, iron)
        k.rod(a * 0.18, 0.46, 0.18, a * 0.21, 1.04, 0.256, 0.025, iron)
      }
      for (let i = 0; i < 5; i++) k.box(0, 0.47, (2 - i) * 0.093, 0.48, 0.035, 0.086, wood)
      for (const y of [0.84, 0.96]) k.box(0, y, 0.245, 0.486, 0.09, 0.032, wood, -0.15)
    })
  k.at(dock.x, 0, dock.z, dock.yaw, () => {
    for (let i = -9; i <= 9; i++)
      k.box(i * 0.284, 0.058, 0, 0.275, 0.116, 3.52, i % 3 === 0 ? '#8a6544' : '#a47953')
    for (const s of [-1, 1])
      for (const a of [-1, 1]) {
        k.cyl(2.48 * s, 0.29, 1.47 * a, 0.14, 0.152, 0.82, wood)
        k.cyl(2.48 * s, 0.65, 1.47 * a, 0.146, 0.147, 0.11, '#eae1d0')
      }
    // The Anchor landing on Silver Street is separate from the Mill Lane booths.
    for (const side of [-1, 1]) {
      k.rod(side * 2.5, 0.67, 1.48, side * 2.5, 0.67, -0.52, 0.034, iron)
      k.rod(side * 2.5, 0.67, -0.52, side * 2.5, 0.12, -0.52, 0.029, iron)
    }
    k.rod(-2.47, 0.67, 1.53, 2.47, 0.67, 1.53, 0.04, iron)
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
const bikeRacks = [
  [2.75, -4, -0.08],
  [3.6, -45, -0.07],
  [7.26, -67, -0.11],
  [13.31, -112, -0.08],
  [86, -156, 0.09],
  [132, -152, 0.11],
  [-125, 215, 0.86],
]
const punts: [number, number, number, string][] = [
  [-162.92, 215.4, -0.98, '#893e34'],
  [-157.6, 223.5, -0.98, '#2b5555'],
  [-150.93, 213.68, -0.96, '#743439'],
  [-132.14, 237.49, -0.65, '#2e4a5b'],
  [-126.57, 242.94, -0.65, '#8e413c'],
  [-127.81, 244.55, -0.65, '#646f4f'],
]

function MooredPunt({ data: [x, z, angle, color] }: { data: [number, number, number, string] }) {
  const body = useRef<RapierRigidBody>(null)
  const time = useRef(x)
  const model = useMemo(() => (k: Kit) => punt(k, 0, 0, 0, color), [color])
  useBeforePhysicsStep((world) => {
    if (!body.current) return
    const b = body.current,
      p = b.translation(),
      v = b.linvel(),
      t = (time.current += world.timestep)
    // Mooring springs centre the hull in the current. The vertical spring
    // balances gravity at the waterline and recovers from a passenger's weight.
    const wave = 0.077 + 0.035 * Math.sin(t * 1.53)
    const force = world.timestep * b.mass()
    b.applyImpulse(
      {
        x: force * (3 * (x - p.x) - 2 * v.x),
        y: force * (20 + 90 * (wave - p.y) - 13 * v.y),
        z: force * (3 * (z - p.z) - 2 * v.z),
      },
      true
    )
    b.setAngvel({ x: 0.008 * Math.cos(t), y: 0.008 * Math.cos(0.7 * t), z: 0.011 * Math.sin(t) }, true)
  })
  return (
    <RigidBody ref={body} position={[x, 0.08, z]} rotation={[0, angle, 0]} colliders={false} canSleep={false}>
      <CuboidCollider args={[3.67, 0.135, 0.64]} position={[0, 0.14, 0]} mass={310} />
      <Model paint={model} />
    </RigidBody>
  )
}

export function MarketLife() {
  return (
    <>
      <Model paint={streetFurniture} />
      <RigidBody type="fixed" colliders={false} position={[dock.x, 0, dock.z]} rotation={[0, dock.yaw, 0]}>
        <CuboidCollider position={[0, 0.058, 0]} args={[2.7, 0.058, 1.76]} />
        <CuboidCollider position={[0, 0.7, 1.755]} args={[2.7, 0.7, 0.04]} />
        {[-1, 1].map((side) => (
          <CuboidCollider key={side} position={[side * 2.62, 0.68, 0.49]} args={[0.06, 0.68, 1.22]} />
        ))}
      </RigidBody>
      {punts.map((data) => (
        <MooredPunt key={data[0]} data={data} />
      ))}
      {bikeRacks.map(([x, z, yaw]) => (
        <RigidBody
          key={z}
          position={[x - 0.19, 0.02, z + 0.075]}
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
          position={[x, 0.36, z]}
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
