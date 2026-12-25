import type { Marker } from '../../geo'

/** The shape of a regional crown. Heights are shares of the trunk below the top spray. */
export type Form = {
  branches: number
  /** The lowest branch, then the length of trunk that carries branches. */
  base: number
  span: number
  /** Spread at a height between the lowest branch (0) and the top (1), against the widest. */
  width?: (t: number) => number
  /** Lean of the sprays from upright, in radians: the least, then the range. Past 1.57 they hang. */
  lean?: [number, number]
  /** Size of the sprays against an ordinary crown. */
  size?: number
  /** Comes to a point. */
  pointed?: true
  /** Dense evergreens hide their branches. */
  hidden?: true
  /** Long trailing strands. */
  weeping?: true
  /** Sword leaves on this many bare stems. */
  heads?: number
  leaf?: string
  /** Tint of the bark scan. Pale bark needs more than its full brightness. */
  bark?: [number, number, number]
}

const evergreen = '#739689'
const conical: Form = {
  branches: 28,
  base: 0.1,
  span: 0.86,
  width: (t) => 1.1 * (1 - t) ** 0.8 + 0.2,
  lean: [0.95, 0.75],
  size: 1.25,
  pointed: true,
  hidden: true,
  leaf: evergreen,
}
const dome: Form = {
  branches: 14,
  base: 0.1,
  span: 0.8,
  width: (t) => 1.08 * Math.sqrt(1 - 0.75 * t * t),
  lean: [0.35, 1.2],
  size: 1.25,
  hidden: true,
  leaf: evergreen,
}
const column: Form = {
  branches: 24,
  base: 0.06,
  span: 0.9,
  width: (t) => 1.1 * Math.sin(Math.PI * (0.25 + 0.65 * t)) ** 0.6,
  lean: [0.05, 0.35],
  size: 2.2,
  pointed: true,
  hidden: true,
}
/** Trees whose outline tells them apart at a glance. The others share the broadleaf crown. */
const forms: Record<string, Form> = {
  Taxus: dome,
  Pinus: { ...dome, base: 0.3, span: 0.62, leaf: '#86a08c' },
  Cupressus: { ...column, leaf: evergreen },
  // The narrow upright form planted along streets.
  Carpinus: { ...column, base: 0.15, span: 0.8 },
  'Cupressus nootkatensis': { ...conical, lean: [1.9, 0.8] },
  Salix: { branches: 9, base: 0.36, span: 0.6, weeping: true, leaf: '#f1e4b5' },
  // The grafted 'Nana', clipped to a ball on a clear stem.
  Catalpa: {
    branches: 11,
    base: 0.6,
    span: 0.36,
    width: (t) => 1.1 - 0.5 * t * t,
    lean: [0.2, 1.5],
    size: 1.25,
    hidden: true,
  },
  Trachycarpus: { branches: 26, base: 1, span: 0, heads: 1, leaf: '#6f8f4e' },
  Cordyline: { branches: 18, base: 1, span: 0, heads: 6, leaf: '#8a9a5c' },
}

const whiteBark: Form['bark'] = [8, 11.5, 15.5]
const broad: Form = { branches: 8, base: 0.29, span: 0.64 }

/** Undefined for a plain mapped tree, which has no surveyed size. */
export function formOf({ genus, height, diameter_crown }: Marker['tags']): Form | undefined {
  const crown = Number(diameter_crown),
    slender = Number(height) / crown
  if (!crown) return
  // The surveys name any dark evergreen Taxus. A tall one is a conifer.
  if (genus === 'Taxus' && Number(height) > 10 && slender > 1.1) return conical
  if (forms[genus]) return forms[genus]
  // One spiral of eight leaves long gaps up the trunk of a narrow crown.
  // Young trees make do with fewer but larger sprays.
  const young = Math.min(1, Math.max(0.8, Number(height) / 10))
  return {
    ...broad,
    branches: Math.round(broad.branches * young * Math.min(2, Math.max(1, slender / 1.2))),
    size: Math.min(1.3, Math.max(1, slender / 1.4)) / Math.sqrt(young),
    ...(genus === 'Betula' && { bark: whiteBark }),
  }
}
