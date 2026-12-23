import { useContext, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere, Vector3, type Group } from 'three'
import { saxCase, saxYaw, streetViewDistance } from '@camwalk/shared'
import { StreetConditions } from './conditions'
import { reportStreetSound } from './sources'
import { StreetFrustum } from '../streetFrustum'
import { saxCorner, saxCue, songOffset } from './saxCorner'
import { saxFloor } from './tipCoins'
import type { saxPlayer } from './saxPlayer'

const { x, z } = saxCorner

export function Saxophonist() {
  const { tips } = useContext(StreetConditions)
  const y = useMemo(saxFloor, [])
  const bounds = useMemo(() => new Sphere(new Vector3(x, y + 0.95, z), 1.65), [y])
  const thanked = useRef(-Infinity)
  const root = useRef<Group>(null)
  const actor = useRef<ReturnType<typeof saxPlayer>>()
  const nextLoad = useRef(0)
  const nextPose = useRef(0)
  const frustum = useMemo(() => new StreetFrustum(), [])
  useEffect(
    () => () => {
      actor.current?.group.removeFromParent()
      actor.current?.dispose()
      actor.current = undefined
    },
    []
  )
  useFrame(({ camera, clock, gl }) => {
    const distanceSq = camera.position.distanceToSquared(bounds.center)
    const time = clock.elapsedTime
    const player = actor.current
    if (tips?.update(performance.now() / 1000)) {
      thanked.current = time
      reportStreetSound('coin', saxCase.x, saxCase.z, 0)
    }
    if (!player) {
      if (distanceSq > (streetViewDistance + 10) ** 2 || time < nextLoad.current) return
      nextLoad.current = Infinity
      import('./saxPlayer').then(
        ({ saxPlayer }) => {
          if (!root.current) return
          actor.current = saxPlayer()
          root.current.add(actor.current.group)
        },
        () => {
          nextLoad.current = time + 30
        }
      )
      return
    }
    player.group.visible = distanceSq <= streetViewDistance ** 2
    if (!player.group.visible) return
    if (!gl.xr.isPresenting) {
      frustum.update(camera)
      player.group.visible = frustum.intersectsSphere(bounds)
    }
    if (!player.group.visible || time < nextPose.current) return
    const ms = Date.now()
    const { note, breath } = saxCue(songOffset(ms))
    const since = time - thanked.current
    const nod = since < 1.2 ? Math.sin((Math.PI * since) / 1.2) ** 2 : 0
    player.update(ms / 1000, breath, note, nod)
    nextPose.current = distanceSq > 20 ** 2 ? time + 0.08 : time
  })
  return (
    <>
      <group ref={root} position={[x, y, z]} rotation-y={saxYaw} dispose={null} />
      {tips && <primitive object={tips.group} />}
    </>
  )
}
