import * as T from 'three'
import { rng } from '../../art/pixel'
import { nightGlow, riverTime, wetness } from '../materials'

// Build a leafy bough once from the photographed twig, at a scale where the
// individual leaves are a few centimetres long. The geometry, depth pass and
// reflection all use the same cutout. Nothing rotates to follow the camera.
export function boughMap(twig: HTMLImageElement, hanging: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = hanging ? 384 : 1024
  canvas.height = 1024
  const g = canvas.getContext('2d')!
  const random = rng(15192)
  g.lineCap = 'round'
  function shoot(x: number, y: number, turn: number, size: number, width: number) {
    g.save()
    g.translate(x, y)
    g.rotate(turn)
    if (random() > 0.5) g.scale(-1, 1)
    g.drawImage(twig, -width * 0.45, -size, width, size)
    g.restore()
  }
  function stem(x: number, y: number, u: number, v: number, width: number) {
    g.lineWidth = width
    g.strokeStyle = width > 3 ? '#665343' : '#777644'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.stroke()
  }
  if (hanging) {
    // Narrow trailing strands. Roots are at UV.y = 0, just as on an
    // ascending bough, and the mesh bends away from its point of attachment.
    for (let i = -2; i <= 2; i++) {
      let x = 192,
        y = 1020
      const count = 14 + Math.floor(random(8))
      for (let j = 0; j < count; j++) {
        const a = x + i * (1 - j / count) * 5 + random(18) - 9,
          b = y - 40
        stem(x, y, a, b, 3 - (j / count) * 2)
        shoot(a, b, (j % 2 ? 1 : -1) * (0.23 + random(0.45)), 80 + random(58), 28 + random(22))
        x = a
        y = b
      }
    }
  } else {
    g.translate(512, 1024)
    g.scale(0.83, 0.94)
    g.translate(-512, -1024)
    // Each side shoot grows out from the central stalk. The gaps preserve
    // pinpoints of transmitted sunlight between the overlapping clusters.
    for (let i = -1; i <= 1; i++) {
      let x = 512,
        y = 1010
      for (let j = 0; j < 6; j++) {
        const u = x + i * (45 + random(27)) + random(46) - 23,
          v = y - 102 - random(32) + Math.abs(i) * 37
        stem(x, y, u, v, 11 - j * 1.55)
        for (const s of [-1, 1]) {
          if (Math.abs(i) && j === 0 && i !== s) continue
          let ax = u,
            ay = v
          const angle = i * 0.38 + s * (0.43 + random(0.67))
          const count = 2 + Math.floor(random(3))
          for (let t = 0; t < count; t++) {
            const bx = ax + Math.sin(angle) * 49,
              by = ay - Math.cos(angle) * 58
            stem(ax, ay, bx, by, 4 - t * 0.85)
            shoot(ax, ay, angle + (t % 2 ? 0.74 : -0.74), 92 + random(69), 53 + random(23))
            ax = bx
            ay = by
          }
          shoot(ax, ay, angle * 0.72, 88 + random(63), 54 + random(19))
        }
        x = u
        y = v
      }
    }
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

export function leafSurface(map: T.Texture) {
  const mat = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.34,
    vertexColors: true,
    side: T.DoubleSide,
    shadowSide: T.DoubleSide,
  })
  const depth = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map,
    alphaTest: 0.34,
    side: T.DoubleSide,
  })
  // Share the motion with the shadow pass. Anchor each twig at its stem.
  for (const material of [mat, depth])
    material.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = riverTime
      shader.uniforms.night = nightGlow
      shader.uniforms.wet = wetness
      shader.vertexShader =
        'uniform float breeze;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      float phase = dot(instanceMatrix[3].xz,vec2(.61,.49)) + breeze*1.32;
      transformed.x += uv.y*uv.y*(.014*sin(phase)+.006*sin(phase*2.1+uv.x*3.));
      transformed.z += .009*uv.y*sin(phase*1.39);
    `
        )
      if (material === mat) {
        // Foliage transmits diffuse light through both sides of each leaflet.
        shader.fragmentShader =
          'uniform float night; uniform float wet;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
        outgoingLight+=diffuseColor.rgb*vec3(.48,.45,.48)*(1.-night*.92)*(1.-wet*.58);
        outgoingLight=mix(vec3(dot(outgoingLight,vec3(.22,.69,.09))),outgoingLight,.79);
        #include <opaque_fragment>
      `
          )
      }
    }
  return { mat, depth }
}

export function barkSurface(map: T.Texture, normalMap: T.Texture) {
  map.colorSpace = T.SRGBColorSpace
  for (const tex of [map, normalMap]) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
  }
  const mat = new T.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new T.Vector2(0.85, 0.85),
    roughness: 0.91,
    vertexColors: true,
  })
  // Wrap complete repeats around the trunk so the bark grain doesn't stretch
  // to the height of the tree or split at the UV seam.
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      float girth=max(.4,6.28*length(instanceMatrix[0].xyz));
      float loops=max(1.,floor(girth*.71+.5));
      vMapUv=uv*vec2(loops,length(instanceMatrix[1].xyz)*loops/girth);
      vNormalMapUv=vMapUv;
    `
    )
  }
  return mat
}
