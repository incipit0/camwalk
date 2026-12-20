import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { bridgeSection, deckSteps } from './bridgeProfile'
import type { Kit } from './kit'
import { nightGlow, riverTime, surface, wetness } from './materials'
import { bridges } from './streetPlan'

const lip = 0.08
const silver = bridgeSection(bridges.find((f) => f.id === 'w13488289')!)
type Point = [number, number, number]

// Small oval tablet on the Mill Pond side, just below the centre pier.
// The outline is legible in https://www.geograph.org.uk/photo/5275336.
function tablet(k: Kit, y: number) {
  const ellipse = (i: number, scale: number, relief: number): Point => {
    const a = (i * Math.PI) / 10
    return [Math.cos(a) * 0.177 * scale, y + Math.sin(a) * 0.125 * scale, -lip - relief]
  }
  for (let i = 0; i < 20; i++) {
    const a = ellipse(i, 0.89, 0.024),
      b = ellipse(i + 1, 0.89, 0.024)
    const rim = i < 10 ? 'stone:#dfded8' : 'stone:#92a5bc'
    k.tri([0, y, -lip - 0.032], b, a, 'stone:#5f779a')
    k.tri(a, b, ellipse(i, 1, 0.002), rim)
    k.tri(ellipse(i, 1, 0.002), b, ellipse(i + 1, 1, 0.002), rim)
    // Pick out the weathered raised border. Only the highlights on
    // the two central lines are discernible in the photograph.
    k.tri(ellipse(i, 0.7, 0.029), ellipse(i + 0.76, 0.7, 0.029), ellipse(i + 0.4, 0.79, 0.029), 'stone:#a3b4cc')
  }
  for (const v of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.032,
        h = y + v * 0.022
      k.tri(
        [x - 0.016, h - 0.011, -lip - 0.035],
        [x, h + 0.016, -lip - 0.035],
        [x + 0.014, h, -lip - 0.035],
        'stone:#b7cddb'
      )
    }
  }
}

// Lutyens' Portland stone cladding has a continuous arch band and a
// projecting cornice. https://historicengland.org.uk/listing/the-list/list-entry/1409450
export function silverFacing(
  k: Kit,
  i: number,
  side: number,
  dx: number,
  y: number,
  Y: number,
  bottom: number,
  end: number
) {
  const band = (a: number, b: number, c: number, d: number, v: number, V: number, tint: string) => {
    const p: Point = [0, a, side * v],
      q: Point = [dx, b, side * v],
      r: Point = [dx, c, side * V],
      s: Point = [0, d, side * V]
    const uv = ([x, h]: Point): [number, number] => [i * dx + x, h]
    // Both faces must point outwards for the shadow map's normal bias.
    const first = side > 0 ? q : s,
      last = side > 0 ? s : q
    k.tri(p, first, r, tint, [uv(p), uv(first), uv(r)])
    k.tri(p, r, last, tint, [uv(p), uv(r), uv(last)])
  }
  const rise = Y - y
  k.box(
    dx / 2,
    (y + Y) / 2 - 0.01,
    0,
    Math.hypot(dx, rise) + 0.006,
    0.108,
    0.424,
    'portland:#b8c1ca',
    0,
    0,
    Math.atan2(rise, dx)
  )
  if (i >= 0 && i < deckSteps) {
    const crown = (base: number, road: number) => base + 0.2 + 0.26 * (road - base)
    const a = crown(bottom, y),
      b = crown(end, Y)
    band(bottom, end, b, a, lip, lip, 'stone:#c2d6f3')
    band(a, b, b + 0.024, a + 0.024, lip, 0, 'stone:#e4efff')
    // Return the projecting rim into the wall at each springing.
    if (i === 0 || i === deckSteps - 1) {
      const x = i ? dx : 0,
        base = i ? end : bottom,
        top = i ? b : a
      const p: Point = [x, base, 0],
        q: Point = [x, top, side * lip]
      k.tri(p, q, [x, base, side * lip], 'stone:#bac7d4', [
        [0, base],
        [lip, top],
        [lip, base],
      ])
      k.tri(p, [x, top + 0.024, 0], q, 'stone:#bac7d4', [
        [0, base],
        [0, top + 0.024],
        [lip, top],
      ])
      // The bank of w148187173 on the east and the buried end of
      // w143469263 on the west taper past the springings. Follow those
      // edges with a wet stone footing just above the 46 mm kerb.
      if (side < 0) {
        const axis = silver.w + 0.54
        const run = (i ? 2 * silver.w + lip : -lip) - axis
        const taper = i ? -0.23 : 0.44
        k.box(
          x + (i ? 0.1 : -0.1),
          -0.03,
          axis + run / 2,
          Math.abs(taper) + 0.24,
          0.168,
          Math.hypot(run, taper) + 0.04,
          'stone:#526355',
          0,
          Math.atan(taper / run)
        )
      }
    }
    if (side < 0 && i === deckSteps / 2) tablet(k, bottom + 0.153)
    bottom = a + 0.024
    end = b + 0.024
  }
  band(bottom, end, Y, y, 0, 0, 'stone:#e2f1ff')
}

// Carry each chord of the physical arch out to the lip of the Portland
// stone facing. Across the river the courses follow the curve of the vault.
export function silverVaultGeometry() {
  const { point, w, soffit } = silver
  const vertices: number[] = [],
    colours: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const depths = [-w - lip, -w + 0.25, -3.4, -1.9, 0, 1.9, 3.4, w - 0.25, w + lip]
  const columns = depths.length
  for (let i = 0; i <= deckSteps; i++) {
    const t = i / deckSteps
    const y = soffit(t)
    const damp = T.MathUtils.smoothstep(y, 0, 0.65)
    for (let j = 0; j < columns; j++) {
      const v = depths[j]
      const [x, z] = point(t, v)
      const light = (0.49 + 0.45 * (Math.abs(v) / w) ** 2) * (0.4 + 0.6 * damp)
      vertices.push(x, y, z)
      colours.push(light * (0.76 + 0.18 * damp), light, light * (0.75 + 0.31 * damp))
      uv.push(v, i * 0.6)
      if (i && j) {
        const n = i * columns + j
        indices.push(n - columns - 1, n - 1, n, n - columns - 1, n, n - columns)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function vaultMaterial() {
  const stone = surface('portland') as T.MeshStandardMaterial
  stone.vertexColors = true
  const compile = stone.onBeforeCompile
  stone.customProgramCacheKey = () => 'silver-vault'
  stone.onBeforeCompile = (shader, renderer) => {
    compile(shader, renderer)
    Object.assign(shader.uniforms, { riverTime, wetness, nightGlow })
    // The downstream coordinate doubles as the stone map's U axis. Two
    // wave trains drift with the Cam and against it at 25 and 9 cm/s.
    shader.fragmentShader =
      'uniform float riverTime, wetness, nightGlow;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        vec2 arch=vMapUv*3.;
        float swell=arch.x-.25*riverTime;
        float chop=arch.x+.09*riverTime;
        float bend=sin(arch.y*3.1+swell*2.);
        float crossWave=sin(arch.y*1.54-chop*3.+bend);
        float lens=sin(swell*7.1+1.4*bend+1.6*crossWave)+.8*sin(chop*10.2-arch.y*4.1+bend-.94*crossWave);
        float caustic=smoothstep(.65,1.77,lens)*(.25+.75*smoothstep(.0,4.7,abs(arch.x)));
        float daylight=(1.-nightGlow)*(1.-.85*wetness);
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(.057,.094,.106)*daylight*caustic;
        `
      )
  }
  return stone
}

export function SilverVault() {
  const vault = useMemo(() => new T.Mesh(silverVaultGeometry(), vaultMaterial()), [])
  useEffect(
    () => () => {
      vault.geometry.dispose()
      vault.material.dispose()
    },
    [vault]
  )
  // The road paving is receiver-only. Keep the boats in shade under it.
  return <primitive object={vault} castShadow receiveShadow />
}
