import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { city } from '../geo'
import { nightGlow, riverTime, wetness } from './materials'
import { nearest } from './streetPlan'

const river = city.water.filter((f) => f.tags.name === 'River Cam' || f.tags.name === 'Mill Pond')

// One shared planar reflection across the mapped river polygons. Render the
// extra pass only near a bank. The distant surface uses the HDR sky instead.
function makeMirror() {
  const coords: number[] = []
  for (const f of river) {
    const rings = [f.points, ...(f.holes ?? [])].map((r) => r.map(([x, z]) => new T.Vector2(x, -z)))
    const indices = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
    const flat = rings.flat()
    for (const tri of indices) for (const i of tri) coords.push(flat[i].x, flat[i].y, 0)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const water = new Reflector(geometry, {
    textureWidth: 768,
    textureHeight: 480,
    multisample: 0,
    clipBias: 0.0001,
    shader: {
      uniforms: { textureMatrix: { value: null }, tDiffuse: { value: null }, color: { value: null } },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 reflection;
        varying vec2 point;
        void main(){
          point=position.xy;
          reflection=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        varying vec4 reflection;
        varying vec2 point;
        uniform float time;
        uniform float rain;
        uniform float night;
        float hash(vec2 p){
          vec3 v=fract(p.xyx*.1031);
          v+=dot(v,v.yzx+33.33);
          return fract((v.x+v.y)*v.z);
        }
        float noise(vec2 p){
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                     mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
        }
        void main(){
          vec2 drift=vec2(.28,-.59)*time;
          float broad=noise(point*vec2(1.,2.7)+drift)-.5;
          float small=noise(point*vec2(4.4,12.)-drift*1.6+broad)-.5;
          float chop=noise(point*vec2(10.,21.)+time*1.35)-.5;
          vec2 offset=vec2(broad*.018+small*.012,small*.033+broad*.023+chop*(.009+.013*rain));
          vec2 uv=reflection.xy/reflection.w;
          vec3 scene=texture2D(tDiffuse,clamp(uv+offset,.001,.999)).rgb;
          float dist=distance(point,vec2(cameraPosition.x,-cameraPosition.z));
          float fresnel=1.-clamp(cameraPosition.y/max(1.,dist),0.,1.);
          vec3 silt=vec3(.032,.087,.067)*(1.-night*.86)*(1.+broad*.35);
          vec3 col=mix(silt,scene*vec3(.54,.67,.63),.16+.6*fresnel);
          col+=vec3(.36)*smoothstep(.57,.82,small+chop)*(1.-night);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    },
  })
  water.position.y = -0.011
  water.rotation.x = -Math.PI / 2
  const mat = water.material as T.ShaderMaterial
  Object.assign(mat.uniforms, { time: riverTime, rain: wetness, night: nightGlow })
  return water
}
export function River() {
  const mirror = useMemo(makeMirror, [])
  useEffect(
    () => () => {
      mirror.dispose()
      mirror.geometry.dispose()
    },
    [mirror]
  )
  useFrame(({ camera }) => {
    const { x, z } = camera.position
    // Overhead map tiles must all use the same HDR water surface. Switching
    // reflection methods with the tile centre produces seams on the Cam.
    mirror.visible =
      camera instanceof T.PerspectiveCamera &&
      x < 0 &&
      river.some((f) => f.points.some((v, i) => i > 0 && nearest(x, z, v, f.points[i - 1]) < 75 * 75))
  })
  return <primitive object={mirror} />
}
