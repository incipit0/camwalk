import { useMemo, useEffect, useContext } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from 'three'
import { StreetFrustum } from '../streetFrustum'
import { StreetConditions, type Conditions } from './conditions'
import { reportStreetSound } from './sources'
import { busSuspension, trafficMotion } from './trafficRoutes'
import { vehicleFleet } from './trafficVehicles'

export function Traffic({ night, rain }: Conditions) {
  const { listener } = useContext(StreetConditions)
  const { fleet, motion, view, body } = useMemo(
    () => ({
      fleet: vehicleFleet(),
      motion: trafficMotion(),
      view: new StreetFrustum(),
      body: new Sphere(),
    }),
    []
  )
  useEffect(() => fleet.dispose, [fleet])
  useFrame(({ camera, gl }, dt) => {
    const eye = listener?.current ?? camera.position
    motion.advance(dt, eye, rain, night)
    view.update(camera)
    fleet.begin()
    for (const v of motion.vehicles) {
      const { x, z } = v.pos
      const distance = (eye.x - x) ** 2 + (eye.z - z) ** 2
      if (distance < 40 ** 2) reportStreetSound(v.kind, x, z, v.speed)
      if (distance > 270 ** 2) continue
      const bus = v.kind === 'bus'
      body.center.copy(v.pos)
      body.radius = bus ? 7.4 : 3
      if (distance > 68 ** 2 && !gl.xr.isPresenting && !view.intersectsSphere(body)) continue
      // Front and rear axles take separate heights over the bridge crown.
      const a = v.path.sample(v.at - (bus ? 2.65 : 1.379), v.rear)
      const b = v.path.sample(v.at + (bus ? 3.2 : 1.343), v.front)
      const yaw = Math.atan2(b.x - a.x, b.z - a.z)
      const pitch = bus ? Math.atan2(b.y - a.y, 5.85) : 0
      const y = bus ? a.y + ((b.y - a.y) * 2.65) / 5.85 : v.pos.y
      fleet.add(
        v.kind,
        v.id,
        x,
        z,
        yaw,
        v.at,
        v.braking,
        night,
        rain,
        y,
        pitch,
        v.doors,
        bus ? busSuspension(x, z, y, yaw, pitch) : 0
      )
    }
    fleet.end()
  })
  return <primitive object={fleet.group} />
}
