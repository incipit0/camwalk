import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
/** A rectangle before Nos 26 to 29, by its distance along their front and out from it. */
const before = (a: number, b: number, out: number): [Vec2, Vec2, Vec2, Vec2] => {
  const at = (x: number, z: number): Vec2 => [199.3 + 0.7379 * x - 0.6751 * z, 427.5 + 0.6751 * x + 0.7379 * z]
  return [at(a, 0), at(b, 0), at(b, out), at(a, out)]
}

export default {
  bounds: [180.5, 408, 224, 452.5],
  homes: ['w151554002', 'w182357081', 'w182357077', 'w134121285', 'w134022603', 'w151554019', 'w151554022'],
  solids: [
    // Bay windows and planting behind the railings, then the two flights of steps.
    ['area-28', before(-6.1, 2.6, 1.35), 1.2],
    ['area-27-north', before(4.55, 5.46, 1.25), 1.2],
    ['area-27', before(6.82, 18.98, 1.25), 1.2],
    ['area-26', before(20.34, 24.65, 1.25), 1.2],
    ['steps-29', before(-7.5, -6.2, 1.2), 0.7],
    ['steps-28', before(2.7, 4, 1.2), 0.7],
  ],
} satisfies PlacePlan
