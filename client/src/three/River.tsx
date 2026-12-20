import { useEffect, useMemo } from 'react'
import { useFrame, useThree, type RootState } from '@react-three/fiber'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { nightGlow, riverTime, wetness } from './materials'
import { SilverVault } from './SilverVault'
import { nearest } from './streetPlan'
import { mirrorDistance, mirrorLevel, nearRiver, river } from './streetFrustum'

// The combined sphere covers almost 2 km. Reject a triangle only if a single
// plane excludes all three corners, allowing 1 cm for rounding at the edge.
function inView(frustum: T.Frustum, vertices: T.Vector3[]) {
  triangle: for (let i = 0; i < vertices.length; i += 3) {
    for (const plane of frustum.planes) {
      if (
        plane.distanceToPoint(vertices[i]) < -0.01 &&
        plane.distanceToPoint(vertices[i + 1]) < -0.01 &&
        plane.distanceToPoint(vertices[i + 2]) < -0.01
      )
        continue triangle
    }
    return true
  }
  return false
}

// One shared planar reflection across the mapped river polygons. Render the
// extra pass only near a bank. The distant surface uses the HDR sky instead.
export function makeRiverMirror(renderer: T.WebGLRenderer) {
  const vertices: T.Vector3[] = []
  for (const f of river) {
    const rings = [f.points, ...(f.holes ?? [])].map((r) => r.map(([x, z]) => new T.Vector2(x, -z)))
    const indices = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
    const flat = rings.flat().map(({ x, y }) => new T.Vector3(x, y, 0))
    for (const tri of indices) for (const i of tri) vertices.push(flat[i])
  }
  const geometry = new T.BufferGeometry().setFromPoints(vertices)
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
        float ripple(vec2 p,vec2 span,vec2 scale,vec2 phase){
          // A pixel near the horizon can cover several metres of river.
          // Fade each octave before its reflections break into single pixels.
          vec2 cells=span*scale;
          return (noise(p*scale+phase)-.5)/(1.+dot(cells,cells));
        }
        void main(){
          // World space keeps the wave fronts steady through a turn. Let
          // the long ripples travel north-west through the Queens' reach
          // at 25 cm/s, with shorter ripples running back at 9 cm/s.
          vec2 p=mat2(.8,-.6,.6,.8)*point;
          vec2 drift=vec2(.035,-.45)*time;
          vec2 span=fwidth(p);
          float broad=ripple(p,span,vec2(.68,1.8),drift);
          float small=ripple(p,span,vec2(3.25,10.),-drift*2.+broad);
          float chop=ripple(p,span,vec2(8.,19.),vec2(time*1.35));
          vec2 offset=vec2(broad*.011+small*.007,(small+broad)*.021+chop*(.008+.009*rain));
          vec2 uv=reflection.xy/reflection.w;
          vec3 scene=texture2D(tDiffuse,clamp(uv+offset,.001,.999)).rgb;
          vec2 view=point-vec2(cameraPosition.x,-cameraPosition.z);
          float h=cameraPosition.y-(${mirrorLevel});
          float grazing=1.-h*inversesqrt(max(.001,dot(view,view)+h*h));
          float fresnel=clamp(.13+.58*grazing+.095*broad+.065*small,0.,1.);
          vec3 silt=vec3(.05,.086,.061)*(1.-night*.86)*(1.+broad*.36+small*.18+chop*.1);
          vec3 col=mix(silt,scene*vec3(.64,.70,.67),fresnel);
          // Catch skylight along a narrow part of each crest. Deep shade
          // under Silver Street leaves just the faint broken contours.
          float sky=smoothstep(.024,.47,dot(scene,vec3(.21,.72,.07)));
          float ridge=small+.35*chop-.165;
          float crest=smoothstep(.075,.435,broad*.38+chop);
          float glint=crest*(1.-smoothstep(.018,.105,abs(ridge)));
          col+=vec3(.155,.15,.14)*glint*(.14+.86*sky)*(1.-night)*(1.-.72*rain);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    },
  })
  // Reflector defaults to RGBA16F even when the phone can only render
  // into RGBA8. Select the attachment before Three first binds the mirror.
  if (
    !renderer.extensions.has('EXT_color_buffer_float') &&
    !renderer.extensions.has('EXT_color_buffer_half_float')
  )
    water.getRenderTarget().texture.type = T.UnsignedByteType
  water.position.y = mirrorLevel
  water.rotation.x = -Math.PI / 2
  const mat = water.material as T.ShaderMaterial
  Object.assign(mat.uniforms, { time: riverTime, rain: wetness, night: nightGlow })
  const projection = new T.Matrix4()
  const frustum = new T.Frustum()
  water.visible = false
  function update({ camera, gl, scene }: Pick<RootState, 'camera' | 'gl' | 'scene'>) {
    const { x, z } = camera.position
    // Keep overhead map tiles consistent. In play the camera has already
    // moved at priority -1. Test the frustum in the water mesh's local space.
    let visible =
      nearRiver(camera) &&
      river.some((f) =>
        f.points.some(
          (v, i) => nearest(x, z, v, f.points[i ? i - 1 : f.points.length - 1]) < mirrorDistance ** 2
        )
      )
    if (visible && !gl.xr.isPresenting && !(camera instanceof T.ArrayCamera)) {
      water.updateWorldMatrix(true, false)
      projection
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(water.matrixWorld)
      visible = inView(frustum.setFromProjectionMatrix(projection), vertices)
    }
    if (water.visible && !visible) {
      // Reflector's nested pass stops here. Finish an empty list at depth 1
      // so its last draw no longer retains districts unloaded after a teleport.
      const reflection = gl.renderLists.get(scene, 1)
      reflection.init()
      reflection.finish()
    }
    water.visible = visible
  }
  return { mirror: water, update }
}
export function River() {
  const renderer = useThree((state) => state.gl)
  const { mirror, update } = useMemo(() => makeRiverMirror(renderer), [renderer])
  useEffect(
    () => () => {
      mirror.dispose()
      mirror.geometry.dispose()
    },
    [mirror]
  )
  useFrame(update)
  return (
    <>
      <primitive object={mirror} />
      <SilverVault />
    </>
  )
}
