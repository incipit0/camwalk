import * as T from 'three'
import { terrainGrids, terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../geo'

// Weathering, blinds and the apparent height of the skyline all depend
// on the street outside. Reuse the survey at its original spacing. The
// finer grids fit side by side above the outer one in a single R8
// texture. Their elevations only range up to 6.5 m, so use 3 cm steps.
// The small insets outside the centre keep the level of the outer sheet.
const surveys = terrainGrids.filter((g, i) => g.parent === i - 1)
const sheets = surveys.map((g, i) => ({
  ...g,
  left: surveys.slice(1, i).reduce((x, grid) => x + grid.width, 0),
  top: i > 0 ? surveys[0].height : 0,
  range: i > 0 ? 8 : 32,
}))
const width = Math.max(...sheets.map((g) => g.left + g.width))
const height = Math.max(...sheets.map((g) => g.top + g.height))
let levels: T.DataTexture | undefined

function streetLevels() {
  if (levels) return levels
  const data = new Uint8Array(width * height)
  for (const g of sheets) {
    for (let j = 0; j < g.height; j++) {
      let index = (g.top + j) * width + g.left
      for (let i = 0; i < g.width; i++) {
        const y = terrainHeight(g.x + i * g.step, g.z + j * g.step)
        data[index++] = Math.min(255, Math.round((y * 255) / g.range))
      }
    }
  }
  levels = new T.DataTexture(data, width, height, T.RedFormat)
  levels.userData.shared = true
  levels.magFilter = levels.minFilter = T.LinearFilter
  levels.needsUpdate = true
  return levels
}

// Select the finest available sheet before the single vertex lookup.
// The half-texel inset keeps edge samples on the correct sheet.
const lookup = sheets
  .map((g, i) => {
    const bounds = `vec2(${g.x},${g.z}), vec2(${g.east},${g.south})`
    const choose = i ? `if(all(equal(p, clamp(p,${bounds}))))` : `p=clamp(p,${bounds});`
    return `${choose} address=vec3(p/${g.step}. + vec2(${g.left + 0.5 - g.x / g.step},${g.top + 0.5 - g.z / g.step}),${g.range}.);`
  })
  .join('\n')

export function useStreetLevel(shader: T.WebGLProgramParametersWithUniforms, draped = false) {
  shader.uniforms.streetLevels = { value: streetLevels() }
  shader.uniforms.draped = { value: draped }
  shader.vertexShader =
    `
    varying float aboveStreet;
    uniform sampler2D streetLevels;
    uniform bool draped;
    float levelAt(vec2 p) {
      vec3 address;
      ${lookup}
      return texture2D(streetLevels,address.xy/vec2(${width},${height})).r*address.z;
    }
  ` +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      `
    #include <project_vertex>
    #ifdef USE_INSTANCING
      // Reuse the transformed vertex, including any translated parent.
      // Give all of a pane the same local ground reference.
      float worldY=cameraPosition.y+dot(mvPosition.xyz,viewMatrix[1].xyz);
      aboveStreet=worldY-levelAt((modelMatrix*instanceMatrix[3]).xz);
    #else
      // All vertices in a draped paving batch are at street level.
      // Asphalt on roofs and flags on high ledges still need the lookup.
      vec3 site=(modelMatrix*vec4(transformed,1.)).xyz;
      aboveStreet=draped ? 0. : site.y-levelAt(site.xz);
    #endif
  `
    )
  shader.fragmentShader = 'varying float aboveStreet;\n' + shader.fragmentShader
}

// A single-channel, city-wide map of sheltered edges. Streets and paths
// share this so dirt gathers along the actual gutters and wall bases even
// when UVs are rotated or a road is split across several OSM ways.
// 2048² × 1 byte. Derive it once from the same geometry as the street.
export const shelter: { value: T.DataTexture | null } = { value: null }

// Neither texture is a direct material property. Keep the survey and
// shelter mask in memory for the next renderer, but detach the old GL
// handles and their disposal callbacks when this renderer goes away.
export function releaseSurfaceWear() {
  levels?.dispose()
  shelter.value?.dispose()
}

export function makeShelter(paint: (line: (a: Vec2, b: Vec2, radius: number, weight: number) => void) => void) {
  if (shelter.value) return
  const n = 2048,
    pixels = n / 840
  const data = new Uint8Array(n * n)
  paint(([x, z], [u, v], radius, weight) => {
    const px = (x + 450) * pixels - 0.5,
      pz = (z + 450) * pixels - 0.5
    const dx = (u - x) * pixels,
      dz = (v - z) * pixels
    // The strongest stamp at a pixel is the nearest half-pixel sample.
    // Project onto the segment and round to the original discrete step,
    // including both endpoints. A point obstacle uses step zero.
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) * 2))
    const project = steps / (dx * dx + dz * dz || 1)
    const r = Math.max(1.32, radius * pixels),
      scale = 1 / (r * r)
    const x0 = Math.max(0, Math.ceil(px + Math.min(0, dx) - r)),
      x1 = Math.min(n - 1, Math.floor(px + Math.max(0, dx) + r))
    const z0 = Math.max(0, Math.ceil(pz + Math.min(0, dz) - r)),
      z1 = Math.min(n - 1, Math.floor(pz + Math.max(0, dz) + r))
    // A stamp can only reach rows within r of its centre. Clip each
    // scanline to that strip to avoid scanning a long diagonal's whole box.
    const slope = Math.abs(dz) > r ? dx / dz : 0
    const reach = slope ? r * (1 + Math.abs(slope)) : Infinity
    for (let j = z0; j <= z1; j++) {
      const centre = px + (j - pz) * slope
      const left = Math.max(x0, Math.ceil(centre - reach)),
        right = Math.min(x1, Math.floor(centre + reach))
      for (let h = left; h <= right; h++) {
        const k = j * n + h
        if (data[k] >= weight) continue
        const i = Math.max(0, Math.min(steps, Math.round(((h - px) * dx + (j - pz) * dz) * project)))
        const a = px + (dx * i) / steps,
          b = pz + (dz * i) / steps
        const d2 = ((a - h) ** 2 + (b - j) ** 2) * scale
        if (d2 >= 1) continue
        const t = 1 - d2
        data[k] = Math.max(data[k], weight * (t * t * t))
      }
    }
  })
  const map = new T.DataTexture(data, n, n, T.RedFormat)
  map.userData.shared = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  shelter.value = map
}
