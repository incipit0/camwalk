import { createContext, useContext, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { marketStalls, saxCorner, streetViewDistance, terrainHeight, type Pose } from '@camwalk/shared'
import { mirrorLevel, StreetFrustum } from './streetFrustum'
import { walkHeight } from './walkHeight'
import { paintDrop, paintRevision } from './drySurface'
import { StreetConditions, type StreetScene } from './life/conditions'
import { active, motion, pedestrians, surveyPedestrians } from './life/pedestrians'
import { districtRoster, type DistrictActor } from './life/districtRoster'
import { marketCast, marketMotion } from './life/marketCrowd'
import { attention } from './life/attention'
import { giveWay } from './life/giveWay'
import { aprons, uniform, serving } from './life/marketProps'
import { Cyclists } from './life/Cyclists'
import { Punting } from './life/Punting'
import { Traffic } from './life/Traffic'
import { MarketSteam } from './life/MarketSteam'
import { Saxophonist } from './life/Saxophonist'

const jackets = [
  0x344654, 0xad8056, 0x773f36, 0x536859, 0x2c3542, 0x906342, 0x446673, 0x302c33, 0x918272, 0x706745, 0x34333a,
  0x97534d, 0x287578, 0xc5842c, 0xe1c5ae, 0x583e67, 0x335176,
]
const trousers = [0x2a3035, 0x38445c, 0x1f2528, 0x504846, 0x47596b, 0x373436, 0x9f8b6d]
const skinTones = [0xd6a07f, 0xbc805f, 0xe0af92, 0x89553e, 0xd39977, 0xeabc9c, 0xb57754]
const hairColors = [0x372720, 0x211b19, 0x70503c, 0x292322, 0xb19979, 0x48352b, 0x847c74, 0x1f1916]
const accessories = [0x8c4d38, 0x353036, 0x303e37, 0x644039, 0xb28951, 0x3f5066]
// October 2025, coloured umbrellas and hooded walkers on King's Parade.
// https://www.youtube.com/watch?v=lllz4SRNiTw&t=794s
const umbrellas = [0x523669, 0x2d3949, 0x972339, 0x1a2434, 0x27656c]
const tau = 2 * Math.PI
const daylight = { night: false, rain: false }
const clamp = (x: number) => T.MathUtils.clamp(x, 0, 1)
const ease = (x: number) => x * x * (3 - 2 * x)

function profile(points: [number, number][]) {
  return new T.LatheGeometry(
    points.map(([y, r]) => new T.Vector2(r, y)),
    8
  )
}

function joint(parent: T.Object3D, x: number, y: number, z = 0) {
  const bone = new T.Object3D()
  bone.position.set(x, y, z)
  parent.add(bone)
  return bone
}

type Part = { bone: T.Object3D; local: T.Matrix4; color: T.Color; walker: number; rainOnly: boolean }

export function crowd(live = false, districts = districtRoster()) {
  const group = new T.Group()
  const fabric = new T.MeshStandardMaterial({ roughness: 0.88 })
  const sphere = new T.SphereGeometry(1, 8, 5)
  const box = new T.BoxGeometry()
  // Fold the thin canopy back underneath to shade the interior too.
  const canopy = profile([
    [0.21, 0],
    [0.16, 0.34],
    [0, 0.57],
    [0.016, 0.57],
    [0.174, 0.34],
    [0.225, 0],
  ])
  const coat = profile([
    [-0.085, 0],
    [-0.085, 1.13],
    [0.15, 0.9],
    [0.39, 0.97],
    [0.485, 1],
    [0.542, 0.82],
    [0.58, 0.44],
    [0.58, 0],
  ])
  const limb = profile([
    [-1, 0],
    [-1, 0.76],
    [-0.3, 0.98],
    [0, 1],
    [0.09, 0.68],
    [0.09, 0],
  ])
  const parts = new Map<T.BufferGeometry, Part[]>()
  const animate: ((t: number, weather: StreetScene, eye?: T.Vector3, visiting?: DistrictActor) => boolean)[] =
    []
  const palm = new T.Vector3()
  const view = new StreetFrustum()
  const body = new T.Sphere(new T.Vector3(), 2.52)
  const palette = new Map<number, T.Color>()
  const forward = new T.Vector3()
  const players: Pose[] = []

  function add(
    geo: T.BufferGeometry,
    bone: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    rz = 0,
    rainOnly = false
  ) {
    const local = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)),
      new T.Vector3(w, h, d)
    )
    if (!parts.has(geo)) parts.set(geo, [])
    if (!palette.has(color)) palette.set(color, new T.Color(color))
    parts.get(geo)!.push({ bone, local, color: palette.get(color)!, walker: animate.length, rainOnly })
  }

  const cast = live ? [...pedestrians, ...marketCast] : surveyPedestrians
  for (const actor of cast) {
    const id = animate.length
    const plan = 'role' in actor ? undefined : actor
    const market = 'role' in actor ? actor : undefined
    const { action, lane, seatHeight } = plan ?? { seatHeight: 0, lane: 0 }
    if (live && plan?.surveyOnly) {
      animate.push(() => false)
      continue
    }
    const vendor = market?.role === 'vendor'
    const stall = market && marketStalls.find((s) => s.id === market.stall)!
    const visit = market && marketMotion(market)
    const seat = seatHeight > 0
    const phone = seat || action === 'photo' || action === 'record'
    const notice =
      live && !phone && action !== 'cross' && action !== 'tip' && action !== 'listen'
        ? attention(id, vendor ? stall : undefined)
        : undefined
    const stepAside =
      notice && (action === 'walk' || market?.role === 'customer' || market?.role === 'visitor')
        ? giveWay(id, market?.role === 'customer')
        : undefined
    const poseAt = plan && motion(plan)
    const person = new T.Object3D()
    const scale = vendor || seat ? 1 : 0.912 + ((id * 7) % 13) * 0.014
    person.scale.setScalar(scale)
    const waist = joint(person, 0, 0.88)
    const torso = joint(waist, 0, 0)
    const head = joint(torso, 0, 0.645, -0.023)
    const skin = skinTones[id % skinTones.length]
    const hair = hairColors[id % hairColors.length]
    const top = vendor ? (id % 2 ? 0xf2dab1 : 0xf9eddf) : jackets[id % jackets.length]
    const pants = trousers[id % trousers.length]
    const bag = accessories[id % accessories.length]
    const shoe = id % 3 === 2 ? 0x563a2e : 0x282526
    const sole = id % 4 === 0 ? 0xc4baa7 : 0x1c1b1b
    const width = 0.18 + ((id * 3) % 5) * 0.009
    const long = !vendor && !seat && id % 3 === 1
    const umbrella = (action === 'walk' || action === 'cross') && lane >= 0 && id % 3 !== 2
    const hood = !vendor && !umbrella && !seat && id % 2 === 0
    const pack = !vendor && !seat && (id % 4 === 0 || id % 4 === 3)
    const hem = long ? 0.134 : 0
    add(coat, torso, top, 0, -hem, 0, width, 1 + hem / 0.58, 0.139)
    add(box, torso, 0x383336, 0, 0.21 - hem / 2, -0.133, 0.009, 0.54 + hem, 0.009)
    add(sphere, torso, skin, 0, 0.597, 0, 0.067, 0.094, 0.067)
    if (hood) {
      add(sphere, torso, top, 0, 0.534, 0.1, 0.157, 0.091, 0.106, 0.4)
      add(sphere, head, top, 0, 0.117, 0.051, 0.125, 0.178, 0.133, 0, 0, true)
    }
    if (long) {
      add(sphere, torso, bag, 0, 0.572, -0.017, 0.134, 0.071, 0.135)
      add(box, torso, bag, -0.051, 0.393, -0.14, 0.078, 0.329, 0.023, 0, -0.07)
    }
    if (vendor && stall) {
      uniform(add, box, sphere, torso, head, aprons[stall.kind])
    } else if (pack) {
      add(box, torso, bag, 0, 0.285, 0.188, 0.292, 0.346, 0.131)
      add(sphere, torso, bag, 0, 0.457, 0.19, 0.147, 0.077, 0.071)
      add(box, torso, 0x2b2826, 0, 0.219, 0.273, 0.234, 0.181, 0.048)
      add(box, torso, bag, 0, 0.208, 0.28, 0.23, 0.161, 0.043)
      add(box, torso, 0xbf9c72, 0, 0.42, 0.259, 0.052, 0.037, 0.008)
    } else if (id % 2 && !seat) {
      add(box, torso, bag, 0, 0.275, -0.136, 0.038, 0.372, 0.016, 0, 0.632)
      add(box, torso, bag, -0.149, 0.49, -0.081, 0.038, 0.167, 0.022, 0.68, 0.42)
      add(box, torso, bag, 0.155, 0.056, -0.108, 0.038, 0.183, 0.02, -0.43, 0.49)
      add(box, waist, bag, 0.202, -0.096, 0, 0.087, 0.226, 0.254)
      add(box, waist, 0x453a33, 0.242, -0.05, 0, 0.021, 0.138, 0.259)
    }
    // Layered hair, jaw, ears and a shallow nose keep the silhouette legible in profile.
    add(sphere, head, skin, 0, 0.119, 0, 0.089, 0.117, 0.1)
    add(sphere, head, skin, 0, 0.064, -0.026, 0.075, 0.072, 0.078)
    add(sphere, head, skin, 0, 0.086, -0.099, 0.014, 0.025, 0.021, 0.35)
    const smile = vendor ? joint(head, 0, 0.047, -0.103) : undefined
    if (smile) {
      add(box, smile, 0x7a4039, 0, 0, 0, 0.026, 0.006, 0.006)
      for (const side of [-1, 1])
        add(box, smile, 0x7a4039, side * 0.019, 0.004, 0, 0.019, 0.005, 0.006, 0, side * 0.56)
    } else add(box, head, 0x7a4039, 0, 0.048, -0.102, 0.039, 0.005, 0.006)
    add(sphere, head, hair, 0, 0.177, 0.008, 0.097, 0.077, 0.107)
    add(sphere, head, hair, 0, 0.12, 0.056, 0.092, 0.111, 0.065)
    if (id % 5 === 1) {
      add(sphere, head, hair, 0, 0.178, 0.103, 0.061, 0.063, 0.055)
    } else if (id % 3 === 1) {
      add(sphere, head, hair, 0, 0.03, 0.09, 0.117, 0.183, 0.074, -0.18)
    } else if (!vendor && id % 4 === 0) {
      add(sphere, head, bag, 0, 0.211, 0, 0.102, 0.071, 0.112)
      add(sphere, head, bag, 0, 0.182, 0, 0.108, 0.027, 0.115)
    } else if (id % 3 === 2) {
      add(sphere, head, hair, 0, 0.036, -0.026, 0.077, 0.054, 0.079)
    }
    const legs = [-1, 1].map((side) => {
      add(sphere, head, skin, 0.087 * side, 0.09, 0.002, 0.013, 0.026, 0.017)
      add(sphere, head, 0x49372e, 0.035 * side, 0.114, -0.093, 0.009, 0.004, 0.005)
      add(box, head, hair, 0.035 * side, 0.13, -0.092, 0.03, 0.006, 0.006, 0, -0.09 * side)
      if (id % 6 === 3) {
        add(box, head, 0x282626, side * 0.041, 0.124, -0.106, 0.081, 0.009, 0.008)
        add(box, head, 0x282626, side * 0.082, 0.124, -0.05, 0.008, 0.008, 0.118)
        add(sphere, head, 0x403732, side * 0.039, 0.111, -0.106, 0.03, 0.019, 0.005)
      }
      if (pack) {
        add(box, torso, bag, side * 0.123, 0.39, -0.114, 0.041, 0.34, 0.037, -0.1)
        add(sphere, torso, bag, side * 0.123, 0.528, 0.011, 0.028, 0.04, 0.15)
      }
      const arm = joint(torso, side * width, 0.471)
      arm.rotation.z = 0.091 * side
      const elbow = joint(arm, 0, -0.291)
      add(sphere, arm, top, 0, 0, 0, 0.072, 0.076, 0.08)
      add(limb, arm, top, 0, 0, 0, 0.069, 0.296, 0.077)
      add(limb, elbow, top, 0, 0, 0, 0.058, 0.257, 0.066)
      add(sphere, elbow, skin, 0, -0.309, 0, 0.035, 0.076, 0.047)
      const handset = phone && side === 1 ? joint(elbow, -0.035, -0.334) : undefined
      if (handset) {
        add(box, handset, 0x252429, 0, 0.042, 0, 0.079, 0.154, 0.012)
        add(box, handset, 0x91adb9, 0, 0.042, 0.007, 0.069, 0.137, 0.005)
      }
      if (umbrella && side === 1) {
        const grip = joint(elbow, 0, -0.31)
        grip.rotation.x = -2.11
        add(box, grip, 0x322f35, 0, 0.399, 0, 0.016, 1.004, 0.016, 0, 0, true)
        add(canopy, grip, umbrellas[id % umbrellas.length], 0, 0.65, 0, 1, 1, 1, 0, 0, true)
      }
      const thigh = joint(waist, side * 0.092, 0)
      const shin = joint(thigh, 0, -0.42)
      const ankle = joint(shin, 0, -0.41)
      // Tuck the upper trouser leg inside the coat. The lower panels of
      // long coats follow each moving thigh independently.
      const tuck = seat ? 0 : long ? 0.202 : 0.057
      add(limb, thigh, pants, 0, -tuck, 0, 0.089, 0.425 - tuck, 0.099)
      if (long) add(limb, thigh, top, 0, 0, 0, 0.111, 0.225, 0.127)
      add(limb, shin, pants, 0, 0, 0, 0.075, 0.416, 0.084)
      add(sphere, ankle, shoe, 0, -0.024, -0.02, 0.059, 0.06, 0.092)
      add(sphere, ankle, shoe, 0, -0.044, -0.089, 0.061, 0.039, 0.099)
      add(sphere, ankle, sole, 0, -0.073, -0.061, 0.064, 0.018, 0.134)
      return { arm, elbow, thigh, shin, ankle, side, handset, footZ: 0, ankleY: 0, lift: 0 }
    })
    const parcel = stall && market?.role !== 'visitor' ? joint(legs[1].elbow, -0.05, -0.31) : undefined
    if (parcel && stall) serving(add, box, sphere, parcel, stall.kind)
    let lastTip = Infinity
    animate.push((t, weather, eye, visiting) => {
      const route = visiting?.plan ?? plan
      if (route && !active(route, weather)) return false
      const shopping = visit?.(t, weather)
      const street = (visiting?.poseAt ?? poseAt)?.(t)
      const pose = shopping ?? street
      if (!pose) return false
      const { x: px, z: pz, walk: walking } = pose
      const distanceSq = eye ? (px - eye.x) ** 2 + (pz - eye.z) ** 2 : 0
      if ((visiting || id >= surveyPedestrians.length) && distanceSq > streetViewDistance ** 2) return false
      // Bench heights already include their paving. Walkers stand on the
      // same footway, deck or landing as the player.
      const floor = seat ? terrainHeight(px, pz) : walkHeight(px, pz)
      // Sunlight's 72 m shadow map projects to within 80 m of the camera
      // on the pavement. Keep those casters even behind the player's back.
      if (eye && distanceSq > (market ? 22 ** 2 : 90 ** 2)) {
        // StreetFrustum drops both depth planes by the Cam. The main and
        // reflected scenes are fully fogged at 308 m, even in sunshine.
        const depth = (px - eye.x) * forward.x + (pz - eye.z) * forward.z + (mirrorLevel - eye.y) * forward.y
        if (depth - Math.abs((floor - mirrorLevel) * forward.y) > 316) return false
        body.center.set(px, floor, pz)
        if (!view.intersectsSphere(body)) return false
      }
      const gait = (pose.travelled / (1.15 * scale) + id * 0.317) % 1
      const sway = Math.cos(gait * tau) * walking
      const idle = Math.sin(t * 1.62 + id)
      const raising =
        action === 'record'
          ? ease(clamp(0.35 + 2.8 * Math.sin((t * tau) / 19.2)))
          : action === 'photo'
            ? ease(clamp(0.5 + 1.15 * Math.sin(t * 0.62 + id * 2.4)))
            : 0
      const talking = action === 'chat' ? Math.max(0, Math.sin(t * 0.82) * (id % 2 ? 1 : -1)) : 0
      const pointing = action === 'shop' ? ease(clamp(Math.sin(0.76 * t + id * 2.75) * 1.15)) : 0
      // Some listeners nod on the beat, others on alternate beats. A small
      // delay and different weight shifts keep friends from moving in lockstep.
      const listening = street?.listening ?? 0
      const tipAge = street?.tipAge ?? Infinity
      const age = vendor && stall ? t - (weather.servedAt?.get(stall.id) ?? -Infinity) : Infinity
      const handoff = age < 1.55 ? ease(clamp(Math.min(age / 0.46, (1.55 - age) / 0.58))) : 0
      const serve = Math.max(handoff, shopping?.serve ?? 0)
      const eat = shopping?.eat ?? 0
      const buyer = age < 1.9 && stall ? weather.servedTo?.get(stall.id) : undefined
      const close = !eye || (px - eye.x) ** 2 + (pz - eye.z) ** 2 < 18 ** 2
      const reaction =
        close && notice
          ? notice(
              t,
              pose,
              players,
              age,
              buyer ? (weather.walkers?.get(buyer)?.current ?? undefined) : undefined
            )
          : undefined
      const shift = close ? stepAside?.(t, pose, serve || eat ? undefined : players, visiting?.plan) : undefined
      const focus = (reaction?.focus ?? 0) * (1 - eat) * (vendor ? 1 : 1 - serve)
      const turn = (reaction?.turn ?? 0) * focus
      const wave = (reaction?.wave ?? 0) * (1 - serve)
      if (smile) smile.scale.set(1 + 0.32 * focus, 0.6 + 1.35 * focus, 1)
      const highCounter = stall?.kind === 'bakery' ? 0.39 : 0
      const beat = listening ? (t * tau) / 0.8 + (id % 5) * 0.19 : 0
      const nod = listening && Math.sin(beat / (id % 2 ? 1 : 2)) * listening
      const rock = listening && Math.sin(beat / 4 + id) * listening
      const toss = listening && ease(clamp(Math.min(tipAge / 0.36, (1 - tipAge) / 0.64)))
      const clasp = id % 3 === 0 && !phone ? listening * (1 - toss) : 0
      person.position.set(px + (shift?.x ?? 0), floor, pz + (shift?.z ?? 0))
      if (shift?.x || shift?.z) person.position.y = walkHeight(person.position.x, person.position.z)
      person.rotation.y = pose.yaw + 0.42 * handoff * (1 - focus)
      torso.rotation.set(
        (seat ? -0.17 : weather.rain ? -0.11 : -0.023) +
          0.011 * idle -
          0.18 * toss -
          0.29 * serve -
          0.075 * eat,
        sway * 0.083 + 0.093 * talking + turn * (vendor ? 0.42 + 0.31 * handoff : 0.19),
        0.024 * (walking * Math.sin(gait * tau) + (1 - walking) * idle) + 0.064 * rock + (shift?.lean ?? 0)
      )
      // A companion is on the other shoulder on the return leg.
      const pair = route ? lane * Math.cos(pose.yaw - route.yaw) : 0
      head.rotation.y =
        pose.look +
        (action === 'wait' ? 0.42 : 0.13) * Math.sin(0.93 * t + id) +
        pair * 0.58 * (1 + Math.sin(0.71 * t + (route?.phase ?? 0))) * (1 - listening)
      head.rotation.x =
        (phone ? -0.38 + raising * 0.47 : action === 'shop' ? -0.31 : -0.04) +
        0.066 * idle -
        0.067 * talking +
        0.095 * nod -
        0.36 * toss
      if (shopping) {
        head.rotation.y *= 1 - eat
        head.rotation.x -= 0.19 * eat + 0.11 * serve + (vendor ? 0.12 * (1 - serve) : 0)
      }
      if (focus && reaction) {
        head.rotation.y += (reaction.turn - torso.rotation.y - head.rotation.y) * focus
        const pitch = (vendor ? 0.08 + 0.17 * handoff : 0.02) - reaction.nod * (vendor ? 0.28 : 0.12)
        head.rotation.x += (pitch - head.rotation.x) * focus
      }
      // Sample each sole at its final world position, including a sidestep.
      // On a slope or kerb the lower foot may need the pelvis to drop too.
      const c = Math.cos(person.rotation.y) * scale
      const s = Math.sin(person.rotation.y) * scale
      let hip = seat ? seatHeight + 0.099 : 0.915 - walking * (0.023 + 0.021 * Math.cos(gait * tau * 2))
      for (const leg of legs) {
        const { side } = leg
        const step = (gait + (side > 0 ? 0.5 : 0)) % 1
        const swing = clamp((step - 0.54) / 0.46)
        const reach = (step < 0.54 ? step / 0.54 : 1 - ease(swing)) - 0.5
        leg.footZ = seat ? -0.45 + 0.046 * side : 0.54 * 1.15 * reach * walking
        const aside = (shift?.stride ?? 0) * (1 - walking)
        leg.lift =
          0.115 * Math.sin(Math.PI * swing) ** 2 * walking +
          (aside ? 0.063 * aside * Math.max(0, side * Math.sin(12 * t + id)) : 0)
        const x = person.position.x + 0.092 * side * c + (leg.footZ - 0.061) * s
        const z = person.position.z - 0.092 * side * s + (leg.footZ - 0.061) * c
        const support = walkHeight(x, z)
        const sole = seat ? support : support + paintDrop(group, x, z, support)
        leg.ankleY = (sole - person.position.y) / scale + 0.091 + leg.lift
        if (!seat) hip = Math.min(hip, leg.ankleY + Math.sqrt(0.83 ** 2 - leg.footZ ** 2))
      }
      waist.position.y = hip
      for (const { arm, elbow, thigh, shin, ankle, side, handset, footZ, ankleY, lift } of legs) {
        // Stance covers 54% of a stride. Solve both leg segments to keep
        // the planted foot still while the other swings through.
        const vertical = hip - ankleY
        const r = Math.hypot(vertical, footZ)
        const slope = Math.atan2(-footZ, vertical)
        const bend = Math.acos(clamp((0.42 ** 2 + r * r - 0.41 ** 2) / (0.84 * r)))
        thigh.rotation.x = slope + bend
        const shinAngle = Math.atan2(
          -footZ - 0.42 * Math.sin(thigh.rotation.x),
          vertical - 0.42 * Math.cos(thigh.rotation.x)
        )
        shin.rotation.x = shinAngle - thigh.rotation.x
        ankle.rotation.x = -shinAngle - 1.6 * lift
        const gesture = talking * (0.54 + 0.34 * idle * side) + (side === 1 ? pointing + toss : 0)
        arm.rotation.x = seat ? 0.52 : 0.286 * sway * side - 0.113 + gesture * 0.66 + 0.29 * clasp
        elbow.rotation.x = seat ? 1.3 : 0.233 + 0.083 * sway * side + gesture * 1.33 + 0.44 * clasp
        elbow.rotation.z = -side * 0.74 * clasp
        if (vendor) {
          // Alternate prep hands. A live order takes priority over the next sale.
          const chop = Math.sin(4.7 * t + id) * side
          const offer = side === 1 ? serve : 0
          arm.rotation.x = 0.46 + highCounter + 0.83 * offer + 0.11 * chop * (1 - offer)
          elbow.rotation.x = 1.04 - 0.48 * offer + 0.15 * chop * (1 - offer)
          elbow.rotation.z = -side * 0.32 * (1 - offer)
          if (side === -1) {
            // Wave with the empty hand, keeping the serving level in the other.
            arm.rotation.z = -0.091 - 0.69 * wave
            arm.rotation.x += (1.5 - arm.rotation.x) * wave
            elbow.rotation.x += (1.67 - elbow.rotation.x) * wave
            elbow.rotation.z = elbow.rotation.z * (1 - wave) + (reaction?.sweep ?? 0) * 0.52 * (1 - serve)
          }
        } else if (shopping && side === 1) {
          // Reach across the counter, then carry the serving level between bites.
          const carry = (shopping.food ? 1 : eat) * (1 - serve)
          arm.rotation.x =
            arm.rotation.x * (1 - serve - carry) + (1.23 + highCounter) * serve + (0.24 + 0.85 * eat) * carry
          elbow.rotation.x = elbow.rotation.x * (1 - serve - carry) + 0.54 * serve + (1.53 + 0.75 * eat) * carry
          elbow.rotation.z = -0.52 * eat
        } else if (handset) {
          arm.rotation.set(0.58 + 1.06 * raising, 0.2, -0.05)
          elbow.rotation.x = 1.42 - 0.48 * raising
          handset.rotation.x = -arm.rotation.x - elbow.rotation.x - 0.49 * (1 - raising)
        } else if (umbrella && side === 1) {
          const open = weather.rain
          arm.rotation.set(open ? 0.24 : arm.rotation.x, 0, open ? 0 : 0.091)
          if (open) elbow.rotation.x = 2.14
        }
      }
      if (parcel && shopping) {
        const { arm, elbow } = legs[1]
        parcel.quaternion.copy(arm.quaternion).multiply(elbow.quaternion).invert()
        parcel.position.z = -0.094 * serve
        // A hidden portion can stay in the batch without repacking all walkers.
        const offering = handoff > 0 ? age < 0.72 : shopping.food
        parcel.scale.setScalar(offering ? (vendor ? Math.min(1, serve * 2) : 1) : 0)
      }
      person.updateMatrixWorld(true)
      if (lastTip < 0.36 && tipAge >= 0.36 && tipAge < 0.7 && weather.tips) {
        palm.set(0, -0.309, 0).applyMatrix4(legs[1].elbow.matrixWorld)
        weather.tips.toss(palm.x, palm.y, palm.z, performance.now() / 1000)
      }
      lastTip = tipAge
      return true
    })
  }

  // The invisible joint hierarchies drive one instance batch per shape.
  const batches = Array.from(parts, ([geometry, pieces]) => {
    const mesh = new T.InstancedMesh(geometry, fabric, pieces.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(pieces.length * 3), 3)
    group.add(mesh)
    return { mesh, pieces, active: [] as Part[], range: { start: 0, count: 0 } }
  })
  const scratch = new T.Matrix4()
  const visible = new Array<boolean>(animate.length)
  // Approximate the warm counter lamps in the existing instance batch.
  const lamplight = new T.Color(3.4, 2.15, 1.25)
  const lit = new T.Color()
  let raining = false,
    night = false
  let frozenAt: number | undefined
  let frozenRevision = 0
  let frozenRoster: ReturnType<typeof districts.at>
  function update(
    t: number,
    camera?: T.Camera,
    weather: StreetScene = daylight,
    streetTime = t,
    observer = camera?.position
  ) {
    const roster = observer && districts.at(observer.x, observer.z)
    if (camera) {
      view.update(camera)
      forward.setFromMatrixColumn(camera.matrixWorld, 2).negate()
    } else if (weather === daylight) {
      const revision = paintRevision(group)
      if (frozenAt === t && revision === frozenRevision && roster === frozenRoster) return
      frozenRoster = roster
      frozenRevision = revision
    }
    frozenAt = camera || weather !== daylight ? undefined : t
    let changed = raining !== weather.rain || night !== weather.night
    raining = weather.rain
    night = weather.night
    // Skip distant groups without animating them. Include their full footprint
    // so individual people enter view in turn on the approach.
    const nearCorner =
      !camera ||
      (camera.position.x - saxCorner.x) ** 2 + (camera.position.z - saxCorner.z) ** 2 <=
        (streetViewDistance + 25) ** 2
    const nearMarket =
      !camera ||
      (camera.position.x - 108.7) ** 2 + (camera.position.z + 152.44) ** 2 <= (streetViewDistance + 40) ** 2
    players.length = 0
    if (live && weather.walkers) {
      for (const { current: p } of weather.walkers.values()) {
        if (!p || p.punt || p.seated) continue
        if (camera && (p.x - camera.position.x) ** 2 + (p.z - camera.position.z) ** 2 >= 24 ** 2) continue
        if (Math.abs(p.y - walkHeight(p.x, p.z)) <= 1.25) players.push(p)
      }
    }
    for (let i = 0; i < animate.length; i++) {
      const local = i >= surveyPedestrians.length
      const nearby = i >= pedestrians.length ? nearMarket : nearCorner
      const visiting = roster?.get(i)
      const show =
        (!local || nearby) &&
        animate[i](local || visiting ? streetTime : t, weather, camera?.position, visiting)
      if (show !== visible[i]) changed = true
      visible[i] = show
    }
    // Stable instance order keeps colours attached to their walker. Repack
    // only when the cast or lighting changes. Returning poses use the absolute clock.
    group.visible = visible.includes(true)
    if (!group.visible) return
    for (const { mesh, pieces, active, range } of batches) {
      if (changed) {
        active.length = 0
        for (const piece of pieces) {
          if (!visible[piece.walker] || (piece.rainOnly && !raining)) continue
          const vendor =
            night &&
            piece.walker >= pedestrians.length &&
            marketCast[piece.walker - pedestrians.length]?.role === 'vendor'
          mesh.setColorAt(active.length, vendor ? lit.copy(piece.color).multiply(lamplight) : piece.color)
          active.push(piece)
        }
        mesh.count = active.length
        mesh.visible = active.length > 0
        range.count = active.length * 16
        mesh.instanceColor!.needsUpdate = true
      }
      if (!mesh.visible) continue
      for (let i = 0; i < active.length; i++) {
        const { bone, local } = active[i]
        mesh.setMatrixAt(i, scratch.multiplyMatrices(bone.matrixWorld, local))
      }
      // WebGL clears ranges after upload. Reuse the one contiguous range.
      mesh.instanceMatrix.updateRanges[0] = range
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    for (const { mesh } of batches) {
      mesh.geometry.dispose()
      mesh.dispose()
    }
    fabric.dispose()
  }
  return { group, update, dispose }
}

// A street comparison should show the same walking phase regardless of
// capture order or frame rate. Keep map thumbnails clear of passing figures.
export const CrowdMode = createContext<'live' | 'still' | 'hidden'>('live')

export function People() {
  const mode = useContext(CrowdMode)
  const { night, rain } = useContext(StreetConditions)
  if (mode === 'hidden') return null
  if (mode === 'still') return <Walkers still />
  return (
    <>
      <Walkers still={false} />
      <MarketSteam />
      <Saxophonist />
      <Cyclists night={night} rain={rain} />
      <Punting night={night} rain={rain} />
      <Traffic night={night} rain={rain} />
    </>
  )
}

function Walkers({ still }: { still: boolean }) {
  const people = useMemo(() => crowd(!still), [still])
  const weather = useContext(StreetConditions)
  useEffect(() => people.dispose, [people])
  useFrame(({ clock, camera, gl }) =>
    still
      ? people.update(0, undefined, undefined, 0, camera.position)
      : people.update(
          clock.elapsedTime,
          gl.xr.isPresenting ? undefined : camera,
          weather,
          Date.now() / 1000,
          camera.position
        )
  )
  return <primitive object={people.group} />
}
