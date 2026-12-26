import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Swann’s Road. The 2016 council report and Camcycle in Autumn 2026
// document motor services and vehicle hire here. The council’s 2026 plan
// shows the garage yard. Use the mapped service bend w120447133, door lines
// of w144965323, w144965324, w144965326 and w144965327 opposite
// w144965329 and the end of w120447093.
// https://democracy.cambridge.gov.uk/documents/s36919/160851FUL%20-%20Report.pdf#page=1
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
// https://cambridge.gov.uk/media/wptjq1k2/schedule-2569-cambridge-city-council.pdf#page=188
// Estimate the limits of the asphalt, concrete repairs, drain and parking
// paint. All surfaces follow the terrain. No change to the service roads.

// Metres from the bend, down the yard and towards the hire counter.
const length = Math.hypot(10.8, 8.3)
const at = (s: number, r: number): Vec2 => [
  2244.6 - (10.8 * s + 8.3 * r) / length,
  -1161.3 + (8.3 * s - 10.8 * r) / length,
]
function strip(k: Kit, a: number, b: number, near: number, far: number, y: number, colour: string) {
  pave(k, [at(a, near), at(b, near), at(b, far), at(a, far)], y, colour)
}
export default {
  *paint(k) {
    // Below the standard service road at -0.021 m. Follow each shift in
    // the wall line and leave the verge against Swann’s Road intact.
    pave(
      k,
      [
        at(-7.12, 1.68),
        at(-7.12, -5.8),
        at(-5.89, -12.96),
        at(-5.19, -17.32),
        at(5.35, -17.07),
        at(6.46, -16.42),
        at(14.28, -16.88),
        at(23.46, -17.01),
        at(35.33, -17.41),
        at(42.3, -17.53),
        at(44.24, -17.45),
        at(44.37, -12.6),
        at(43.62, 1.1),
        at(40, 1.62),
        at(8.96, 2.97),
        at(9.28, 18.21),
        at(3.12, 18.28),
        at(0.82, 16.9),
        at(-1.4, 9.38),
        at(-2.92, 4.14),
        at(-5.64, 2.37),
      ],
      -0.034,
      'asphalt:#a39f98'
    )
    yield

    // The four workshops have individually cast thresholds. The last
    // two share a drain across the apron at the lower end of the yard.
    const apron: [number, number, number, number, number, string][] = [
      [-5.18, 5.34, -17.27, -17.01, -12.92, '#b9b6ad'],
      [6.48, 14.28, -16.39, -16.84, -12.06, '#bdb8ac'],
      [14.28, 23.46, -16.84, -16.97, -11.8, '#c2c0b8'],
      [23.46, 35.25, -16.97, -17.37, -11.8, '#b7b6ae'],
    ]
    for (const [a, b, left, right, edge, tint] of apron) {
      pave(k, [at(a, left), at(b, right), at(b, edge), at(a, edge)], -0.026, 'pavement:' + tint)
      yield
    }
    strip(k, 14.28, 35.25, -11.82, -11.63, -0.018, 'grate:#59574f')
    for (const s of [9.88, 15.92, 19.68, 23.46, 28.31, 33.05])
      strip(k, s - 0.014, s + 0.014, -16.35, s < 14 ? -12.06 : -11.83, -0.016, 'marking:#8a867c')
    yield

    // The flags run on to the last louvred door. Keep the office and
    // loading bays clear, with spaces by the two windows on the return.
    pave(
      k,
      [
        at(7.24, 2.73),
        at(8.75, 2.73),
        at(8.75, 1.32),
        at(18.78, 0.87),
        at(18.78, 2.51),
        at(8.98, 2.94),
        at(9.28, 21.77),
        at(7.62, 21.77),
      ],
      -0.026,
      'flags:#c6bcaa'
    )
    yield
    const white = 'marking:#dad5be'
    strip(k, 9.17, 16.43, 0.79, 0.864, -0.017, white)
    for (const s of [9.17, 11.59, 14.01, 16.43]) strip(k, s - 0.038, s + 0.038, -4.01, 0.79, -0.017, white)
  },
} satisfies Place
