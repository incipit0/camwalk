import { useLoader } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { texture, nightGlow } from './materials'
import { pembrokeCrop, pembrokeSourceHeight, pembrokeSourceWidth } from './pembrokeCrop'
import { textureURL } from './textureURL'

// Andreas Mischok's CC0 Cambridge photograph (Poly Haven). Each guide is a
// vertical line from sill to eaves in a 5600 × 2800 measurement of the source.
// The mesh stays in the same fixed position as the rest of the architecture.
type Guide = [along: number, pixel: number, bottom: number, top: number]
export function pembrokeWalls(cropped: boolean) {
  const positions: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  function guide(x: number, y: number) {
    const u = (2760 + x) / 5600,
      v = (710 + y) / 2800
    // Convert the survey to source pixels before flipping the texture Y axis.
    if (cropped) {
      const { left, top, width, height } = pembrokeCrop
      uv.push((u * pembrokeSourceWidth - left) / width, 1 - (v * pembrokeSourceHeight - top) / height)
    } else uv.push(u, 1 - v)
  }
  function panel(north: boolean, plane: number, base: number, height: number, guides: Guide[]) {
    for (let i = 1; i < guides.length; i++) {
      const [a, x, y, v] = guides[i - 1],
        [b, X, Y, V] = guides[i]
      const segments = Math.max(1, Math.ceil(Math.abs(a - b) * 2))
      for (let j = 0; j <= segments; j++) {
        const t = j / segments
        const n = positions.length / 3
        const s = a + (b - a) * t
        for (const upper of [false, true]) {
          const pixel = upper ? v + (V - v) * t : y + (Y - y) * t
          guide(x + (X - x) * t, pixel)
          positions.push(north ? s : plane, upper ? height : base, north ? plane : s)
        }
        if (j) faces.push(n - 2, n, n + 1, n - 2, n + 1, n - 1)
      }
    }
  }
  // The Old Library's double-height windows and the north range. A small
  // setback separates the two, leaving the original string course visible.
  panel(true, -3.367, 0.16, 8.31, [
    [7.02, 1015, 711, 575],
    [8.8, 1039, 711, 574],
    [12.1, 1093, 711, 570],
    [15.3, 1149, 710, 566],
    [18.32, 1210, 711, 563],
    [19.86, 1238, 711, 560],
    [20.86, 1258, 718, 563],
    [22.33, 1287, 719, 562],
    [24.54, 1339, 719, 561],
    [26.5, 1383, 719, 558],
    [28.26, 1431, 719, 558],
    [30.56, 1485, 720, 558],
    [33, 1543, 720, 557],
    [35.24, 1594, 721, 557],
    [36.37, 1615, 721, 556],
  ])
  // Six upper brick bays above the open cloister.
  panel(false, 6.9, 3.92, 8.32, [
    [36.34, 50, 607, 478],
    [33.02, 139, 607, 480],
    [29.98, 244, 609, 482],
    [26.94, 345, 611, 487],
    [23.9, 439, 612, 493],
    [20.86, 528, 615, 501],
    [17.82, 603, 618, 509],
  ])
  panel(false, 6.9, 0.085, 8.3, [
    [17.81, 611, 729, 537],
    [14.45, 691, 726, 529],
    [11.3, 761, 722, 552],
  ])
  // Continue the lancet through the triangular gable to its stone apex.
  const start = positions.length / 3
  for (const [z, h, x, y] of [
    [17.81, 8.3, 611, 537],
    [14.45, 8.3, 691, 529],
    [11.3, 8.3, 761, 552],
    [14.475, 12.24, 691, 432],
  ]) {
    positions.push(6.919, h, z)
    guide(x, y)
  }
  faces.push(start, start + 1, start + 3, start + 1, start + 2, start + 3)
  panel(false, 6.9, 0.1, 8.3, [
    [11.3, 764, 719, 552],
    [9.24, 807, 718, 561],
    [6.85, 852, 718, 570],
    [4.9, 886, 718, 576],
    [3.42, 908, 718, 579],
  ])
  panel(false, 7.035, 0.1, 8.3, [
    [3.4, 908, 718, 579],
    [1.91, 932, 719, 579],
  ])
  panel(false, 7.035, 0.1, 8.3, [
    [-1.91, 981, 718, 589],
    [-3.38, 1008, 718, 592],
  ])
  panel(false, 7.035, 4.02, 8.3, [
    [1.91, 932, 649, 578],
    [-1.91, 981, 651, 586],
  ])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

export function PembrokePhoto() {
  const source = '/panoramas/cambridge.jpg'
  const url = textureURL(source)
  const map = useLoader(T.TextureLoader, url)
  const geo = useMemo(() => pembrokeWalls(url !== source), [url])
  const material = useMemo(() => {
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const mat = new T.MeshStandardMaterial({
      map,
      roughness: 0.9,
      color: new T.Color().setScalar(1.3),
      polygonOffset: true,
      polygonOffsetUnits: -1,
    })
    // Fine-grained stone texture supplies detail at arm's length.
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.masonry = { value: texture('stone') }
      shader.uniforms.nightGlow = nightGlow
      shader.vertexShader =
        'varying vec2 localUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n localUV=vec2(position.x+position.z,position.y);'
        )
      shader.fragmentShader =
        'varying vec2 localUV; uniform sampler2D masonry; uniform float nightGlow;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
        #include <emissivemap_fragment>
        float pane=smoothstep(.02,.084,diffuseColor.b)*(1.-smoothstep(.084,.15,diffuseColor.r));
        diffuseColor.rgb*=.89+.24*texture2D(masonry,localUV*.43).g;
        totalEmissiveRadiance+=nightGlow*pane*vec3(.38,.197,.067)*smoothstep(1.3,6.,localUV.y);`
        )
    }
    return mat
  }, [map])
  useEffect(
    () => () => {
      geo.dispose()
      material.dispose()
      map.dispose()
    },
    [geo, material, map]
  )
  return <mesh geometry={geo} material={material} receiveShadow />
}
