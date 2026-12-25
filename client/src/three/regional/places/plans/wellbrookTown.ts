import type { PlacePlan } from '../../places'

// Rendered bays stand in front of the mapped walls. Each row gives the ends of
// the front wall, left to right from the street, then the bay along it.
const bay = (
  name: string,
  [ax, az, bx, bz]: [number, number, number, number],
  from: number,
  to: number
): NonNullable<PlacePlan['solids']>[number] => {
  const d = Math.hypot(bx - ax, bz - az),
    u = (bx - ax) / d,
    v = (bz - az) / d
  const at = (t: number, out: number): [number, number] => [ax + u * t - v * out, az + v * t + u * out]
  return ['bay-' + name, [at(from, -0.1), at(from, 0.98), at(to, 0.98), at(to, -0.1)], 5]
}

export default {
  homes: [
    'w391346834',
    'w486142407',
    'w925185889',
    'w1098930210',
    'w486142406',
    'w1098930212',
    'w486142386',
    'w486142417',
    'w1098930226',
    'w1098930227',
    'w1098930228',
    'w486142387',
    'w1098930211',
    'w486142375',
    'w1098930168',
    'w486138235',
    'w1098930223',
    'w1098930222',
    'w285542822',
    'w1098930167',
  ],
  solids: [
    bay('208', [-1821.6, -2834.5, -1825.2, -2837.5], 2.24, 4.69),
    bay('210', [-1818.8, -2832.2, -1821.6, -2834.5], 0, 2.05),
    bay('212', [-1813.3, -2827.3, -1817.4, -2830.6], 2.76, 5.26),
    bay('214', [-1809.1, -2824, -1813.3, -2827.3], 0, 2.5),
    bay('216', [-1802.6, -2820.4, -1806.6, -2823.4], 2.55, 5),
    bay('218', [-1798.6, -2817.4, -1802.6, -2820.4], 0, 2.45),
    bay('262', [-1780, -2763.6, -1783.1, -2759.7], 2.53, 4.98),
    bay('264', [-1776.9, -2767.6, -1780, -2763.6], 0, 2.45),
  ],
} satisfies PlacePlan
