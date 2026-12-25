import { terrainHeight } from '@camwalk/shared'
import { absolute, type Kit } from '../kit'
import { bicycle } from '../furniture'
import { paintVerges } from './birchVerges'
import { paintPosts } from './kerbPosts'
import {
  carPanels,
  driver,
  front,
  glass,
  paints,
  panelTools,
  rear,
  wheelPanels,
  type Face,
  type Point,
} from '../life/vehiclePanels'
import { paintHobartTrees } from './hobartTrees'
import { paintLimes } from './limes'
import { burleighStands, parkedCars } from './parkingPlan'
import { forecourt, paintPark } from './vineryPark'
import { parkRoad } from './vineryParkPlan'

type Car = (typeof parkedCars)[number]
const hex = (paint: number) => '#' + paint.toString(16).padStart(6, '0')

// Store the panel outlines once, without a running fleet, moving wheels,
// driver artwork or lamps. Bake into the same triangles as the road tile.
type Panel = [Point, Point, Point, Point, string]
function templates() {
  const body: Panel[] = [],
    tyre: Panel[] = []
  const detail: Face = (a, b, c, d, color, patch) => {
    const tint =
      patch === driver || patch === glass
        ? '#435462'
        : patch === front
          ? '#e9e8dc'
          : patch === rear
            ? '#dfb22d'
            : hex(color)
    body.push([a, b, c, d, tint])
  }
  const shell = panelTools((a, b, c, d, color) =>
    body.push([a, b, c, d, color === 0xffffff || color === 0xe4e4e4 ? '' : hex(color)])
  )
  const trim = panelTools(detail)
  carPanels(shell, trim)
  for (const s of [-1, 1]) {
    trim.end(2.198, s * 0.6, 0.287, 0.485, 0.102, 0xbac5cc)
    trim.end(-2.198, s * 0.6, 0.278, 0.47, 0.127, 0x8d2926)
  }
  wheelPanels((a, b, c, d, color) => tyre.push([a, b, c, d, hex(color)]))
  return { body, tyre }
}
let panels: ReturnType<typeof templates> | undefined

export function parkedCar(
  k: Kit,
  car: Pick<Car, 'centre' | 'yaw' | 'scale' | 'height' | 'paint'> & Partial<Car>
) {
  const {
    centre: [x, z],
    yaw,
    scale,
    height,
  } = car
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    base = hex(paints[car.paint])
  const ground = (u: number, v: number) => terrainHeight(x + u * c + v * s, z - u * s + v * c) - 0.009
  const track = 0.822,
    rear = -1.379 * scale,
    nose = 1.343 * scale
  const a = ground(-track, rear),
    b = ground(track, rear),
    p = ground(-track, nose),
    q = ground(track, nose)
  const slope = (p + q - a - b) / (2 * (nose - rear)),
    cross = (b + q - a - p) / (4 * track)
  const y = (a + b) / 2 - rear * slope
  const { body, tyre } = (panels ??= templates())
  function draw(faces: Panel[], transform: (p: Point) => Point) {
    for (const [a, b, c, d, tint] of faces) {
      const A = transform(a),
        C = transform(c)
      k.tri(A, transform(b), C, tint || base)
      if (c !== d) k.tri(A, C, transform(d), tint || base)
    }
  }
  absolute(k, () =>
    k.at(x, 0, z, yaw, () => {
      draw(body, ([u, h, v]) => [u, y + h * height + u * cross + v * scale * slope, v * scale])
      // Set every tyre on the asphalt, including across changes in grade.
      const radius = 0.303
      for (const side of [-1, 1])
        for (const axle of [rear, nose]) {
          const foot = ground(side * track, axle)
          draw(tyre, ([u, h, v]) => [
            side * (track + u * radius),
            foot + (1 + h) * radius,
            axle + side * v * radius,
          ])
        }
    })
  )
}

const byWay = new Map<string, Car[]>()
for (const car of parkedCars) {
  if (!byWay.has(car.way)) byWay.set(car.way, [])
  byWay.get(car.way)!.push(car)
}
/** Everything a street file puts beside its kerbs. */
export function streetParking(k: Kit, id: string, index: number) {
  // Trees and verges are anchored to the same stretch of the road as the cars.
  paintLimes(k, id, index)
  paintHobartTrees(k, id, index)
  if (id === parkRoad.id && index === parkRoad.segment) {
    paintPark(k)
    parkedCar(k, forecourt)
  }
  const cars = byWay.get(id)
  for (const car of cars ?? []) if (car.segment === index) parkedCar(k, car)
  paintVerges(k, id, index)
  paintPosts(k, id, index)
}
export function cycleStands(k: Kit) {
  const finish = '#4c5556'
  for (const [
    i,
    {
      centre: [x, z],
      yaw,
      bike,
    },
  ] of burleighStands.entries())
    k.at(x, 0, z, yaw, () => {
      const u = bike ? -0.095 : 0
      for (const side of [-1, 1]) {
        const v = side * 0.406
        k.rod(u, -0.073, v, u, 0.76, v, 0.032, finish, 8)
        k.rod(u, 0.76, v, u, 0.834, side * 0.328, 0.032, finish, 8)
      }
      k.rod(u, 0.834, -0.344, u, 0.834, 0.344, 0.032, finish, 8)
      if (bike)
        k.at(0.108, 0, 0, i === 0 ? 0.044 : Math.PI - 0.056, () =>
          bicycle(k, i === 0 ? '#317470' : '#572e32', i === 0)
        )
    })
}
