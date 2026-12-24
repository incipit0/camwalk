import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { wetness, nightGlow, releaseSharedTextures, flintProgram, shopGlass } from './materials'
import { startupMark } from './startup'
import { openingUploads } from './firstUpload'
import { progressiveTextures } from './textureDetail'
import {
  clearPreparation,
  prepareArrivalPhoto,
  prepareShader,
  prepareTravel,
  renderStreet,
} from './renderStreet'
import { holdingArrival, presentArrival } from './districtPlan'
import { useTravelTransition } from '../travelTransition'
import { maxLights } from '../visitorTeleports'
import { travelLight } from './travelShaders'

// One scene render. Reconstruct metric view coordinates from the same depth
// buffer as the colour pass, so even moving characters contact the street.
const shader = /* glsl */ `
uniform sampler2D image, zBuffer;
uniform vec2 texel, halfAngle;
uniform vec2 projection;
uniform mat4 world;
uniform float rain, night;
varying vec2 screen;
float viewDepth(vec2 q) {
  return projection.y / (2.*texture2D(zBuffer,q).x-1.+projection.x);
}
vec3 point(vec2 q){
  return vec3((2.*q-1.)*halfAngle,-1.) * viewDepth(q);
}
vec3 tangent(vec3 p,vec2 stepUV){
  vec3 a=point(screen+stepUV)-p, b=p-point(screen-stepUV);
  return abs(a.z)<abs(b.z)?a:b;
}
float obstruction(vec3 p, vec3 n) {
  // Spiral sampling in metres, spanning window reveals and whole cornices.
  float angle=6.283185*fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  vec2 dir=vec2(cos(angle),sin(angle));
  vec2 stepUV=.5/(halfAngle*-p.z);
  float occlusion=0.;
  for(int i=0;i<14;i++){
    float t=(float(i)+.5)/14.;
    vec2 dq=dir*stepUV*(.028+1.48*t*t);
    // Match the sampled depth to the centre of its texel. Continuous UVs
    // combined with discrete depths create visible waves on level lawns.
    vec2 at=(floor((screen+dq)/texel)+.5)*texel;
    vec3 offset=point(at)-p;
    float len2=dot(offset,offset);
    float bias=.001+(-p.z)*.00032;
    float facing=max(0.,(dot(offset,n)-bias)*inversesqrt(len2+.00032)-.042);
    occlusion+=facing*max(0.,1.-len2*.47);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  return max(.43,1.-occlusion*.129);
}
vec3 reflectStreet(vec3 rgb,vec3 p,vec3 wp){
  // Intersect the reflected view ray with the visible street facades. Keep
  // the HDR sky reflection from the physical material where the ray misses.
  vec3 dir=reflect(normalize(p),vec3(world[0].y,world[1].y,world[2].y));
  float jitter=.003*sin(wp.x*31.+wp.z*17.)+.0015*sin(wp.z*86.);
  dir.xy+=vec2(.39,1.)*jitter;
  float stride=.23;
  vec3 test=p;
  for(int i=0;i<18;i++){
    test+=dir*stride;
    stride*=1.18;
    vec2 st=.5-.5*test.xy/(halfAngle*test.z);
    if(max(abs(st.x-.5),abs(st.y-.5))>=.498 || test.z>-.1)break;
    float delta=-test.z-viewDepth(st);
    if(delta>=0. && delta<stride*1.8){
      float edge=1.-smoothstep(.35,.498,max(abs(st.x-.5),abs(st.y-.5)));
      float f=.36+.15*sin(wp.x*.7+wp.z*.97)+.16*sin(wp.x*3.1+wp.z*2.5);
      return mix(rgb,texture2D(image,st).rgb,rain*edge*f*max(0.,.92-abs(wp.y-world[3].y)/length(p)));
    }
  }
  return rgb;
}
${travelLight}
void main(){
  vec3 p=point(screen);
  vec3 rgb=texture2D(image,screen).rgb;
  float ao=1.;
  vec3 n=vec3(0.);
  if(-p.z<87. && -p.z>.42){
    n=normalize(cross(tangent(p,vec2(texel.x,0.)),tangent(p,vec2(0.,texel.y))));
    if(dot(p,n)>0.) n=-n;
    ao=obstruction(p,n);
  }
  // Reduce grain within each GPU quad, avoiding depth breaks. Evaluate
  // derivatives outside the depth branch so all four pixels participate.
  vec2 parity=mod(floor(gl_FragCoord.xy),2.)-.5;
  vec2 slope=abs(vec2(dFdx(p.z),dFdy(p.z)));
  vec2 valid=1.-smoothstep(vec2(.02),vec2(.13),slope);
  float filtered=ao-.74*dot(vec2(dFdx(ao),dFdy(ao)),valid*parity);
  rgb*=mix(clamp(filtered,.43,1.),1.,smoothstep(31.,87.,-p.z));
  if(rain>.01 && -p.z<34. && -p.z>.42){
    vec3 pos=(world*vec4(p,1.)).xyz;
    // The lawn layer sits at -4 cm. Restrict the reflected image to the
    // paved surfaces so the grass stays diffuse in wet weather.
    if(pos.y<.01 && pos.y>-.096 && abs(pos.y+.04)>.012 && (mat3(world)*n).y>.96)
      rgb=reflectStreet(rgb,p,pos);
  }
  // Gentle local contrast and daylight colour response, before tone mapping.
  vec3 blur=vec3(0.);
  for(int i=0;i<4;i++){
    vec2 signXY=vec2(float(i%2),float(i/2))*2.-1.;
    blur+=.25*texture2D(image,screen+texel*signXY).rgb;
  }
  // Sub-pixel rails and window bars benefit from coverage smoothing.
  // Limit sharpening to textured regions away from silhouettes.
  float detail=length(rgb-blur)/(.055+length(rgb)+length(blur));
  rgb=max(vec3(0.),rgb+clamp(rgb-blur,-.18*rgb,.18*rgb)*.32*(1.-smoothstep(.2,.59,detail)));
  rgb=mix(rgb,blur,.105*smoothstep(.24,.69,detail));
  float luma=dot(rgb,vec3(.2126,.7152,.0722));
  rgb=mix(vec3(luma),rgb,.942);
  vec3 shadows=mix(vec3(.944,.987,1.035),vec3(1.),smoothstep(.018,.51,luma));
  rgb*=mix(shadows,vec3(1.),night);
  vec2 lens=2.*screen-1.;
  rgb*=1.028-.063*dot(lens,lens);
  // Soft black point for daylight. Retain true darkness in night mode.
  rgb+=vec3(.0031,.0036,.0041)*(1.-night)*(1.-smoothstep(.01,.21,luma));
  for (int i=0; i<lightCount; ++i) rgb = reveal(rgb,p,lights[i]);
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function setup(renderer: T.WebGLRenderer) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const gl = renderer.getContext() as WebGL2RenderingContext
  // Float targets may be renderable without supporting multisample resolve.
  // Keep the full native image on large displays without a second MSAA copy.
  const formats = gl.getInternalformatParameter(
    gl.RENDERBUFFER,
    hdr ? gl.RGBA16F : gl.RGBA8,
    gl.SAMPLES
  ) as Int32Array | null
  const multisample = formats?.some((n) => n >= 2) ?? false
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  // WebGL2 also supports a standard colour target with the same depth pass.
  const target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: depth,
  })
  const uniforms = {
    image: { value: target.texture },
    zBuffer: { value: depth },
    texel: { value: new T.Vector2() },
    halfAngle: { value: new T.Vector2() },
    projection: { value: new T.Vector2() },
    world: { value: new T.Matrix4() },
    lightCount: { value: 0 },
    lights: { value: new Float32Array(4 * maxLights), needsUpdate: false },
    rain: wetness,
    night: nightGlow,
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 screen; void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: shader,
  })
  const quad = new FullScreenQuad(material)
  return {
    target,
    multisample,
    uniforms,
    quad,
    dispose: () => {
      material.dispose()
      target.dispose()
      quad.dispose()
    },
  }
}

// Survey and verification capture fixed frames. Limit deferred drawing to play.
export function usePrepareShader<Node extends T.Mesh | T.Group = T.Mesh>() {
  const scene = useThree((s) => s.scene)
  const ref = useRef<Node>(null)
  useLayoutEffect(() => {
    if (ref.current && progressiveTextures) return prepareShader(scene, ref.current)
  }, [scene])
  return ref
}

// Some variants only reach the water reflection. Compile matching vertex
// colours, instance attributes and texture slots without loading photos or
// punt textures. Keep the opening's flint program across district changes.
function travelPrograms() {
  const map = new T.Texture()
  const geometry = new T.BufferGeometry()
  const group = new T.Group()
  group.visible = false
  for (const material of [
    new T.MeshStandardMaterial({ map, vertexColors: true }), // trafficVehicles
    new T.MeshLambertMaterial(), // Punting
    new T.MeshLambertMaterial({ vertexColors: true }), // HirePunt accents
    flintProgram(map),
  ]) {
    const mesh = new T.InstancedMesh(geometry, material, 1)
    mesh.setColorAt(0, new T.Color())
    group.add(mesh)
  }
  // The varnished hull has vertex colours but no instance tint. The
  // transparent wake includes a fourth vertex component for opacity.
  const wake = new T.BufferGeometry()
  wake.setAttribute('color', new T.Uint8BufferAttribute([], 4, true))
  group.add(
    new T.InstancedMesh(geometry, new T.MeshLambertMaterial({ map, vertexColors: true }), 1),
    new T.Mesh(wake, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })),
    // The vehicle signals have vertex tint and an opaque map.
    new T.Mesh(geometry, new T.MeshBasicMaterial({ map, vertexColors: true, toneMapped: false })),
    // The transparent lettering over the Bene’t Street window leaves
    // the scene at the dock. Keep its emissive variant for the return.
    new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ map, emissiveMap: map, transparent: true, depthWrite: false })
    ),
    new T.Mesh(geometry, shopGlass(map)),
    new T.Mesh(geometry, new T.MeshStandardMaterial({ map })),
    new T.Mesh(geometry, new T.MeshStandardMaterial({ map, normalMap: map, vertexColors: true }))
  )
  return {
    group,
    dispose() {
      for (const mesh of group.children) if (mesh instanceof T.Mesh) mesh.material.dispose()
      map.dispose()
      geometry.dispose()
      wake.dispose()
    },
  }
}

export function Optics() {
  const renderer = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const { effect, capture } = useTravelTransition()
  const fx = useMemo(() => setup(renderer), [renderer])
  const prepared = useRef(false)
  const programs = useMemo(
    () =>
      progressiveTextures && renderer.extensions.has('KHR_parallel_shader_compile') ? travelPrograms() : null,
    [renderer]
  )
  const lost = useRef(false)
  useEffect(() => {
    const canvas = renderer.domElement
    // Three recreates its resource managers on restore. Detach the old
    // disposal callbacks while the context is lost, before a later texture
    // upgrade or district change tries to delete handles in the new context.
    // Keep all images, vertex arrays, materials and scene objects for reuse.
    function onLoss() {
      lost.current = true
      clearPreparation(scene)
      renderer.renderLists.dispose()
      fx.dispose()
      releaseSharedTextures()
      const materials = new Set<T.Material>()
      scene.traverse((object) => {
        if (object instanceof T.DirectionalLight) object.shadow.map?.dispose()
        if (object instanceof Reflector) object.getRenderTarget().dispose()
        if (
          !(
            object instanceof T.Mesh ||
            object instanceof T.Points ||
            object instanceof T.Line ||
            object instanceof T.Sprite
          )
        )
          return
        if (object instanceof T.InstancedMesh && !object.morphTexture) object.dispose()
        object.geometry.dispose()
        if (Array.isArray(object.material)) object.material.forEach((m) => materials.add(m))
        else materials.add(object.material)
      })
      for (const material of materials)
        for (const value of Object.values(material)) if (value instanceof T.Texture) value.dispose()
    }
    function onRestore() {
      lost.current = false
      // The restored renderer has a fresh program cache. Link the scene
      // together again, including any lighting changed during interruption.
      prepared.current = false
    }
    canvas.addEventListener('webglcontextlost', onLoss)
    canvas.addEventListener('webglcontextrestored', onRestore)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLoss)
      canvas.removeEventListener('webglcontextrestored', onRestore)
      // Fiber can retire the context after these listeners are gone.
      if (!lost.current) releaseSharedTextures()
      programs?.dispose()
      fx.dispose()
    }
  }, [renderer, scene, fx, programs])
  useFrame(({ gl, camera, scene }) => {
    // The context can be lost a frame before its event arrives. Entering
    // Three's draw then can interrupt shader setup and unbalance render lists.
    if (lost.current || gl.getContext().isContextLost()) return
    if (gl.xr.isPresenting) {
      // Stereo draws these meshes directly. Do not stage them again on exit.
      clearPreparation(scene)
      gl.render(scene, camera)
      return presentArrival(camera)
    }
    if (holdingArrival(camera)) return
    if (progressiveTextures && effect?.destination) {
      if (programs) prepareTravel(gl)
      prepareArrivalPhoto(gl, scene, camera, effect.destination)
    }
    // Start linking with the HDR lighting, but avoid drawing a temporary
    // street and hundreds of signs from the renderer's default position.
    if (progressiveTextures && openingUploads() && (prepared.current || !scene.environment)) return
    const { target, uniforms: u, quad } = fx
    const { width, height } = gl.domElement
    if (width !== target.width || height !== target.height) {
      target.samples = fx.multisample && width * height < 3000000 ? 2 : 0
      target.setSize(width, height)
    }
    u.texel.value.set(1 / width, 1 / height)
    const P = camera.projectionMatrix.elements
    u.halfAngle.value.set(1 / P[0], 1 / P[5])
    u.projection.value.set(P[10], P[14])
    u.world.value.copy(camera.matrixWorld)
    gl.setRenderTarget(target)
    // Queue links together before the first draw waits for shader uniforms.
    // Compile with the actual HDR target bound so these programs match play.
    if (!prepared.current && scene.environment) {
      startupMark('compile-start')
      gl.compile(scene, camera)
      startupMark('compile-end')
      prepared.current = true
      clearPreparation(scene)
      // Let shader linking overlap the first physics commit instead of
      // immediately drawing a disposable frame from the default camera.
      gl.setRenderTarget(null)
      return
    }
    const drawn = renderStreet(gl, scene, camera)
    gl.setRenderTarget(null)
    if (!drawn) return
    const now = performance.now()
    const buffer = u.lights.value
    const spot = effect?.sample(now)
    if (spot) {
      buffer[0] = spot.x
      buffer[1] = spot.y
      buffer[2] = spot.z
      buffer[3] = spot.progress
    }
    u.lightCount.value = effect?.visitors.write(buffer, spot ? 1 : 0, camera.position, now) ?? 0
    u.lights.needsUpdate = u.lightCount.value > 0
    quad.render(gl)
    if (effect?.rising && spot?.progress === 1) capture?.(gl.domElement)
    presentArrival(camera)
  }, 1)
  return programs && <primitive object={programs.group} />
}
