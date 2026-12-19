// Granta Place above the weir, along the mapped east bank of w169783540.
// Measure u up the Cam and v out from the bank. Angle the boats upstream
// to leave turning space in the narrow channel opposite the jetty.
const x = -105.4,
  z = 293.92
const dx = -97.89 - x,
  dz = 318.1 - z
const length = Math.hypot(dx, dz),
  yaw = Math.atan2(-dz, dx)
export const southPier = { x, z, yaw, length, edge: 0.9, back: -0.5, height: 0.222, angle: 0.93 }
export function southPoint(u: number, v: number): [number, number] {
  return [x + (dx * u - dz * v) / length, z + (dz * u + dx * v) / length]
}

export const southSlots = Array.from({ length: 8 }, (_, i) => 2 + i * 2.487)
export const southBerths = southSlots.map((u, i) => {
  const { edge, angle, height } = southPier
  const s = Math.sin(angle)
  const [x, z] = southPoint(u + 3.72 * s, edge + 0.67 * s + 3.72 * Math.cos(angle))
  return { x, z, yaw: yaw + Math.PI + angle, color: i % 2 ? '#644136' : '#314255', height }
})
