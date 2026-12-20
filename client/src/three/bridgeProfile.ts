import { bridgeSection, dock, terrainHeight } from '@camwalk/shared'
export { bridgeSection, camDeckHeight, camHeadroom, deckSteps, raised, woodenRise } from '@camwalk/shared'

// Two mapped bridge ways end before the dry face of the bank. At
// Garret Hostel the west landing lies 1.84–2.04 m over the Cam polygon.
// Trinity's south-east corner projects 0.46 m. Carry the road foundation
// just onto land, leaving the measured decks and their slopes unchanged.
export function apronRun(f: { id: string }) {
  return f.id === 'w143623493' ? -2.18 : f.id === 'w166155996' ? 0.61 : 0
}
// The collision walls allow 25 cm for survey skew at each end. Keep
// the route through the same opening, clear of both side rails.
export function bankOpening(f: { id: string }) {
  const { x, z, c, s, w, half } = bridgeSection(f)
  const run = apronRun(f)
  const lo = -half + Math.min(0, run) - 0.25
  const hi = half + Math.max(0, run) + 0.25
  const reach = Math.max(-lo, hi) * Math.abs(c) + w * Math.abs(s)
  return {
    west: x - reach,
    east: x + reach,
    covers(u: number, v: number, clearance = 0) {
      const t = (u - x) * c - (v - z) * s
      return t > lo && t < hi && Math.abs((u - x) * s + (v - z) * c) + clearance < w
    },
  }
}

export function bankApron(f: { id: string }) {
  const run = apronRun(f)
  if (!run) return
  const { point, w, half } = bridgeSection(f)
  const t = run < 0 ? run / (2 * half) : 1
  const u = run < 0 ? 0 : 1 + run / (2 * half)
  return {
    a: point(t, -w),
    b: point(t, w),
    c: point(u, w),
    d: point(u, -w),
    y: terrainHeight(...point(t, 0)),
    end: terrainHeight(...point(u, 0)),
  }
}

export const silverFootway = { centre: 0.53, half: 2.718, kerb: 0.083, flags: 0.082 }
const silver = bridgeSection({ id: 'w13488289' })

// The Essex Building plinth diverges from the parapet line on the
// eastern approach. Continue the paving out to the masonry there.
export function silverFlagsEdge(t: number, side: number) {
  return side * (silver.w - 0.09 + (side > 0 ? Math.max(0, -0.65 * t - 0.025) : 0))
}

// Steps w165371915 connect the raised south footway to The Anchor's
// landing. The handrails, stair collider and walking query share one
// slope, from the top tread out to the level boarding apron.
export const anchorSteps = (() => {
  const { point, w, height, half, c, s } = silver
  const middle = -0.17,
    run = 4.3
  const rise = height(middle) + silverFootway.flags,
    foot = dock.height
  const side = (v: number, progress: number) => point(middle + v * 0.05, -w - run * progress)
  const [x, z] = side(0, 0)
  const heightAt = (u: number, v: number) => {
    const dx = u - x,
      dz = v - z
    const t = -(dx * s + dz * c) / run
    if (t < -1e-8 || t > 1 + 1e-8 || Math.abs(dx * c - dz * s) > half * 0.1 + 1e-8) return
    return rise + (foot - rise) * t
  }
  return { side, rise, foot, run, heightAt, climbYaw: Math.atan2(-s, -c), treads: 17, nosing: 0.051 }
})()
