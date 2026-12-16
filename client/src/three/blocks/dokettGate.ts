import type { Vec2 } from '../../geo'
// Short gated boundary between the two surveyed college corners.
// Kept separate so navigation and the façade share a single line.
export const serviceGate: Vec2 = [-93.98, 70.18]
export const serviceEnd: Vec2 = [-94.8, 60.87]
export const gateSpan = Math.hypot(serviceEnd[0] - serviceGate[0], serviceEnd[1] - serviceGate[1])
export const serviceYaw = Math.atan2(serviceGate[1] - serviceEnd[1], serviceEnd[0] - serviceGate[0])
export const gateObstacles = Array.from({ length: 27 }, (_, i) => ({
  pos: [
    serviceGate[0] + ((serviceEnd[0] - serviceGate[0]) * i) / 26,
    serviceGate[1] + ((serviceEnd[1] - serviceGate[1]) * i) / 26,
  ] as Vec2,
  r: 0.22,
  h: 2.65,
}))
