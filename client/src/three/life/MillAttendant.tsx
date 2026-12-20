import { useContext, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { hireBerths, millSlots } from '@camwalk/shared'
import { riverFigures, riverViewDistance } from './riverFigures'
import { StreetConditions } from './conditions'
import { HireTraffic, type Hull } from './hireFleet'

// In the open bay beside the bridge print, facing local +Z out to the Cam.
function attendant() {
  const { mesh, oval, moved, dispose } = riverFigures(32)
  const arm = new T.Object3D()
  const navy = 0x28496a,
    cream = 0xf9e4bd,
    red = 0xd55237,
    skin = 0xeab18d,
    brown = 0x492d24
  oval(navy, 0, 1.112, 0, 0.214, 0.232, 0.135)
  oval(cream, 0, 1.241, 0.106, 0.097, 0.106, 0.038)
  oval(skin, 0, 1.357, 0.012, 0.076, 0.109, 0.071)
  oval(red, 0, 1.316, 0.04, 0.143, 0.046, 0.126)
  oval(red, 0.055, 1.253, 0.151, 0.033, 0.081, 0.023)
  oval(navy, -0.243, 1.176, 0.064, 0.084, 0.163, 0.083, -0.61, -0.61)
  oval(navy, -0.322, 1.072, 0.245, 0.066, 0.064, 0.159)
  oval(skin, -0.335, 1.045, 0.403, 0.053, 0.053, 0.079)
  // A cream boater with ribbon, dark curls and a slight turn upriver.
  oval(brown, 0.018, 1.53, -0.035, 0.165, 0.158, 0.138)
  oval(skin, 0, 1.507, 0.05, 0.145, 0.156, 0.146)
  for (const s of [-1, 1]) {
    oval(skin, s * 0.141, 1.49, 0.055, 0.026, 0.041, 0.026)
    oval(brown, s * 0.144, 1.565, 0.041, 0.035, 0.073, 0.061)
    oval(0x281d1d, s * 0.051 - 0.031, 1.518, 0.177 + s * 0.012, 0.015, 0.019, 0.012)
    oval(0x983f37, s * 0.016 - 0.035, 1.451, 0.179 + s * 0.005, 0.019, 0.007, 0.008)
  }
  oval(0xc78062, -0.036, 1.485, 0.185, 0.022, 0.022, 0.019)
  oval(cream, 0, 1.633, 0.034, 0.222, 0.022, 0.222)
  oval(navy, 0, 1.659, 0.034, 0.163, 0.042, 0.159)
  oval(cream, 0, 1.703, 0.034, 0.159, 0.059, 0.155)

  const fixed = mesh.count
  function wave(lift: number, swing: number) {
    mesh.count = fixed
    const bend = 0.69 + 1.07 * lift
    const y = -0.204 * Math.cos(bend),
      z = 0.204 * Math.sin(bend)
    oval(navy, 0.21, 1.247 + y / 2, z / 2 - 0.02, 0.081, 0.164, 0.08, -bend, 0.55)
    arm.position.set(0.273, 1.247 + y, z - 0.02)
    arm.rotation.set(1.728 - 1.5 * lift, 0, swing, 'ZXY')
    arm.updateMatrix()
    oval(navy, 0, 0.088, 0, 0.066, 0.151, 0.066, 0, 0, arm)
    oval(cream, 0, 0.206, 0, 0.064, 0.033, 0.061, 0, 0, arm)
    oval(skin, 0, 0.289, 0, 0.055, 0.088, 0.041, 0, 0, arm)
    oval(skin, -0.05, 0.273, 0, 0.023, 0.048, 0.029, 0, 0, arm)
    moved(fixed)
  }
  wave(0, 0)
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1.37, 0.13), 0.74)
  let ready = 0,
    start = -Infinity,
    moving = false
  function update(t: number, boats?: readonly Hull[]) {
    // Arm each berth at rest. A second stroke out of the same berth
    // must not restart the greeting, even if the driver changes.
    for (let i = 0; boats && i < millSlots.length && i < boats.length; i++) {
      const b = boats[i],
        home = hireBerths[i],
        slot = 1 << i
      const d = (b.x - home.x) ** 2 + (b.z - home.z) ** 2
      if (d < 0.1 && Math.abs(b.speed) < 0.1) ready |= slot
      if (!(ready & slot) || d <= 1.9 ** 2) continue
      ready &= ~slot
      if ((b.driver || b.localDriver) && b.speed < -0.2 && b.x < home.x && d < 6 ** 2 && t - start > 6)
        start = t
    }
    const age = t - start
    if (age >= 2.4 && !moving) return
    moving = age < 2.4
    const lift = T.MathUtils.smoothstep(Math.min(age, 2.4 - age), 0, 0.45)
    wave(lift, 0.255 * lift * Math.sin((age - 0.45) * 8))
  }
  return { mesh, update, dispose }
}

export function MillAttendant() {
  const boats = useContext(HireTraffic)
  const { night } = useContext(StreetConditions)
  const root = useRef<T.Group>(null)
  const actor = useRef<ReturnType<typeof attendant>>()
  useEffect(
    () => () => {
      actor.current?.dispose()
      actor.current = undefined
    },
    []
  )
  useFrame(({ camera, clock }) => {
    const { x, z } = camera.position
    const d = (x + 107.83) ** 2 + (z - 276.43) ** 2
    if (night || d > (riverViewDistance + 6) ** 2) {
      actor.current?.dispose()
      actor.current = undefined
      return
    }
    if (!actor.current) {
      if (x >= -108 || d >= riverViewDistance ** 2) return
      actor.current = attendant()
      root.current!.add(actor.current.mesh)
    }
    actor.current.mesh.visible = x < -108 && d < riverViewDistance ** 2
    // Finish a wave in progress but skip berth checks beyond the quay.
    actor.current.update(clock.elapsedTime, d < 60 ** 2 ? boats : undefined)
  })
  return <group ref={root} position={[-107.83, 0, 276.43]} rotation-y={-Math.PI / 2} dispose={null} />
}
