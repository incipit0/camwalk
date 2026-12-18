import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coventShop } from './millCoventShops'
import { face, hungLight, quad, soldiers, type Point } from './millGuestRelief'

// These three gables share the slate pitch, but only No.32 breaks the
// eaves in brick. No.30 has two single sash dormers, set back on lead.
// June 2011, printed pp.29 and 43. The grocer's lettering has since changed.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=33
const slate = 'slate:#70707a',
  black = '#20232a',
  grey = '#989598',
  white = '#ece9dd'

// Eddisons' two views show about a sash-height step above No.30 and
// matching red cornices at Nos.32–34. Keep the roof pitch and the oriels
// at their old datums. Only the upper brickwork rises with the slates.
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
const nipRoof = { eaves: 6.4, ridge: 8.83 },
  cafeStep = 1.3
export const cafeRoof = { eaves: nipRoof.eaves + cafeStep, ridge: nipRoof.ridge + cafeStep }
// The attic sills sit just below the dentils on each side of the gables.
export const cafeAttic = {
  base: cafeRoof.eaves - 0.39,
  sill: cafeRoof.eaves - 0.26,
  sash: cafeRoof.eaves + 0.49,
  height: 1.43,
}

export function guestShop(
  site: { front: Vec2; wall: string; end?: 'west' },
  draw: (k: Kit, w: number) => void
): ReturnType<typeof coventShop> {
  // Both west rakes are exposed. No.30 owns the chimney at the step.
  const nipIn = site.end === 'west'
  return coventShop(
    {
      ...site,
      ...(nipIn ? nipRoof : cafeRoof),
      end: 'west',
      chimney: nipIn,
      gutter: nipIn ? 'banded' : 'plain',
    },
    draw
  )
}

export function guestGableRoof(k: Kit, x: number, brick?: string) {
  const z = brick ? 0.203 : -0.653
  const half = brick ? 1.257 : 0.631
  const eaves = brick ? cafeRoof.eaves + 1.565 : 7.933
  const rise = brick ? 0.943 : 0.79
  const base = brick ? cafeAttic.base : 6.666
  const run = half + 0.105,
    drop = (run * rise) / half,
    rake = Math.hypot(run, drop),
    slope = rake / drop,
    angle = Math.atan2(rise, half)
  const top = eaves + rise
  const peak: Point = [x, top, z + 0.157]
  const ridge: Point = [x, top, -4.085]
  const cladding = brick ?? slate
  // The cheeks are cut to the rake. UVs on the returns follow their
  // actual length rather than the horizontal projection of the face.
  face(k, x, (base + eaves) / 2, z, half * 2, eaves - base, cladding)
  k.tri([x - half, eaves, z], [x + half, eaves, z], [x, top, z], cladding)
  for (const s of [-1, 1]) {
    const u = x + s * half
    const length = z + 2.666
    if (brick) {
      quad(k, [u, base, z], [u, eaves, z], [u, eaves, -2.666], [u, base, 0], brick, ([, y, d]) => [z - d, y])
    } else {
      k.tri([u, base, z], [u, eaves, z], [u, eaves, -2.666], cladding, [
        [0, base],
        [0, eaves],
        [length, eaves],
      ])
    }
    const edge: Point = [x + s * run, top - drop, z + 0.157]
    // Slate courses run parallel to the ridge and down the true pitch.
    quad(k, peak, edge, [x + s * run, top - drop, -2.683], ridge, slate, ([, y, z]) => [z, (y - top) * slope])
    const pitch = -s * angle,
      midX = x + (s * run) / 2,
      midY = top - drop / 2
    k.box(midX, midY, z + 0.134, rake + 0.045, 0.124, 0.152, black, 0, 0, pitch)
    k.box(midX, midY + 0.057, z + 0.212, rake + 0.04, 0.029, 0.058, '#47484a', 0, 0, pitch)
    if (brick) {
      const centre = x + s * 0.457
      const { sash, height } = cafeAttic
      k.box(centre, sash, z + 0.052, 0.904, height + 0.082, 0.112, black)
      hungLight(k, centre, sash, z + 0.111, 0.795, height, white, 'glass:#748391')
      soldiers(k, centre, sash + 0.77, z + 0.048, 0.791, 0.231)
    } else {
      // Curved fretwork under the verge, terminating in a central spear.
      const a: Point = [x, eaves + 0.418, z + 0.057],
        b: Point = [x + s * 0.19, eaves + 0.149, z + 0.057]
      const c: Point = [x + s * 0.463, eaves + 0.031, z + 0.057]
      k.tri(a, b, [x + s * 0.053, eaves + 0.194, z + 0.079], '#383b44')
      k.tri(b, c, [x + s * 0.281, eaves + 0.044, z + 0.079], '#383b44')
      k.box(u + s * 0.034, 6.801, z, 0.078, 0.087, 0.311, grey)
    }
  }
  if (brick) {
    const { sill, sash } = cafeAttic
    quad(k, [x - half, base, z], [x + half, base, z], [x + half, base, 0], [x - half, base, 0], '#83735f')
    k.box(x, sill, z + 0.045, 1.951, 0.122, 0.315, 'stone:#c5beb5')
    k.box(x, sill - 0.073, z + 0.104, 1.852, 0.055, 0.124, grey)
    // Vertical brick pier between the two sashes.
    k.box(x, sash, z + 0.111, 0.064, 1.47, 0.131, '#9b866c')
    k.tri([x - half, eaves, -2.666], [x + half, eaves, -2.666], ridge, brick)
  } else {
    k.tri([x - half, eaves, z + 0.007], [x + half, eaves, z + 0.007], [x, top, z + 0.007], black)
    k.box(x, 7.356, z + 0.056, 1.156, 1.188, 0.13, white)
    hungLight(k, x, 7.358, z + 0.125, 0.984, 1.107, white, 'glass:#8e9da7')
    k.box(x, 6.733, z + 0.063, 1.294, 0.097, 0.244, grey)
    k.box(x, 8.434, z + 0.113, 0.058, 0.92, 0.079, black)
    k.tri([x - 0.058, 8.832, z + 0.149], [x + 0.058, 8.832, z + 0.149], [x, 9.084, z + 0.149], black)
  }
}
