import * as T from 'three'
import { paintedPanels } from './KingStreetArt'
import { xuMosaic } from './XuPaths'
import { releaseSurfaceWear, shelter, useStreetLevel } from './surfaceWear'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import {
  applyPhotoCrop,
  photoCrops,
  photoFallbackURL,
  photoSizes,
  roomExposures,
  skyline,
  textureURL,
} from './textureURL'
import { loadScan } from './scanPreview'
import { firstUpload } from './firstUpload'
import { clearDormantPhotos, progressiveTextures, setPhotoActive, startPreview } from './textureDetail'

// Shared maps stay resident when moving between the two scenes. The renderer
// recreates GPU resources on a context change without downloading them again.
const maps = new Map<string, T.Texture>()

// A loader can upload a projection before its first mesh mounts. Track
// only live uploads, including new ones after a context restore. Texture
// promotion and eviction both dispose the previous allocation.
const uploaded = new Set<T.Texture>()

export function loaderTexture(map: T.Texture) {
  map.onUpdate = () => {
    if (progressiveTextures) uploaded.add(map)
  }
  map.addEventListener('dispose', () => uploaded.delete(map))
  return map
}

// The shadow pass otherwise switches a single depth material between
// plain meshes and coloured instances many times on each street.
export const instanceDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })

export function releaseSharedTextures() {
  // Three borrows the last caster’s map, which can outlive its district.
  instanceDepth.map = null
  instanceDepth.dispose()
  clearDormantPhotos()
  releaseSurfaceWear()
  for (const map of uploaded) map.dispose()
  for (const map of maps.values()) map.dispose()
}

const spans: Record<string, number> = {
  stock: 2,
  plaster: 1,
  flint: 1.22,
  rubble: 2.5,
  stone: 3,
  slate: 3,
  pavement: 1.74,
  cobble: 2.15,
  flags: 1,
  setts: 3.45,
  herringbone: 2,
  brick: 3,
  asphalt: 4.04,
  grass: 2,
  pavers: 1.82,
  foliage: 1.2,
  pantile: 3.2,
}
// Only a few districts use these scans, so they load with the first of them.
const late = new Set(['foliage', 'pantile'])

export function texture(name: string, kind = 'diff') {
  const key = name + '-' + kind
  let tex = maps.get(key)
  if (!tex) {
    const file = '/materials/' + key + '.jpg'
    tex = loadScan(file, textureURL(file))
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 8
    if (kind === 'diff') tex.colorSpace = T.SRGBColorSpace
    // All roughness scans are grayscale. Keep just one channel at every mip.
    if (kind === 'rough') tex.format = T.RedFormat
    tex.userData.shared = true
    tex.repeat.setScalar(1 / spans[name])
    maps.set(key, tex)
  }
  return tex
}

// Start the opening colours and the smaller distant scans while loading
// sky and trees, before Kit builds the streets.
export function preloadSurfaceColours() {
  // On a constrained connection put the road at the player's feet ahead
  // of distant roofs. The normal and roughness JPEGs can start now too.
  for (const name of ['asphalt', 'flags', 'cobble']) {
    texture(name)
    texture(name, 'normal')
    texture(name, 'rough')
  }
  for (const name of Object.keys(spans)) if (!late.has(name)) texture(name)
  if (progressiveTextures) {
    for (const file of Object.values(skyline)) photo(file)
    // A busy Parade can also start facing south towards Bene’t Street.
    // Warm the two small plates at the corner before the district mounts.
    photo('/benet/corner.jpg')
    photo('/benet/library.jpg')
  }
}

export function configurePhoto(map: T.Texture, file: string, url = textureURL(file)) {
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const crop = photoCrops[file]
  if (crop && url !== file) applyPhotoCrop(map, crop)
  return map
}

type Usage = 'district' | 'opening' | 'interior'
const local = new WeakMap<T.Texture, Set<T.Texture>>()

// Some elevations can have many priority previews queued long after a
// teleport. One group can serve several components, including reflections.
export function districtPhotos() {
  const photos = new Set<T.Texture>()
  let owners = 0
  return {
    get: (file: string) => cachedPhoto(file, 'district', photos),
    mount() {
      if (++owners === 1) for (const map of photos) setPhotoActive(map, true)
      return () => {
        if (--owners === 0) for (const map of photos) setPhotoActive(map, false)
      }
    },
  }
}

// The market shots are also used for detailed sash and casement windows
// on nearby buildings. Share one decode per source across the whole city.
export function photo(file: string, usage: Usage = 'district') {
  return cachedPhoto(file, usage)
}

function cachedPhoto(file: string, usage: Usage, district?: Set<T.Texture>) {
  const cached = maps.get(file)
  if (cached) {
    // A second district or a permanent material also uses this image.
    // It must stay available independently of either component's lifetime.
    const owner = local.get(cached)
    if (owner && owner !== district) {
      owner.delete(cached)
      local.delete(cached)
      setPhotoActive(cached, true)
    }
    return cached
  }
  const map = loadPhoto(file, usage)
  if (district) {
    district.add(map)
    local.set(map, district)
  }
  if (usage === 'interior') map.wrapS = T.RepeatWrapping
  configurePhoto(map, file)
  map.userData.shared = true
  maps.set(file, map)
  return map
}

function loadPhoto(file: string, usage: Usage) {
  let map = new T.Texture()
  if (startPreview(map, file)) return map
  const url = textureURL(file)
  const size = photoSizes[file]
  if (url === file && size && typeof createImageBitmap === 'function') {
    // Standalone tools without Vite's prepared assets still cap GPU usage.
    const loader = new T.ImageBitmapLoader()
    loader.setOptions({
      imageOrientation: 'flipY',
      resizeWidth: size[0],
      resizeHeight: size[1],
      resizeQuality: 'high',
    })
    loader.load(
      file,
      (img) => {
        map.image = img
        map.needsUpdate = true
      },
      undefined,
      () => {
        new T.ImageLoader().load(file, (img) => {
          map.image = img
          map.needsUpdate = true
        })
      }
    )
  } else if (url !== file || file.endsWith('.webp')) {
    // Memorials and north Sidney Street share this texture among several
    // meshes. On a WebP miss, repair the same texture for every user.
    const recover = () => {
      const forget = () => {
        local.get(map)?.delete(map)
        maps.delete(file)
      }
      const fallback = photoFallbackURL(file)
      if (!fallback) return forget()
      new T.ImageLoader().load(
        fallback,
        (image) => {
          map.offset.set(0, 0)
          map.repeat.set(1, 1)
          map.image = image
          map.needsUpdate = true
        },
        undefined,
        forget
      )
    }
    // Nearby streets can be mounted behind the camera. Leave those
    // textures on the CPU until Three actually draws their elevations.
    // The original Market Hill WebPs also supply close sash and casement
    // windows. Avoid decoding them synchronously in the middle of a draw.
    const prepared = usage === 'district' && url !== file ? undefined : firstUpload(map, url)
    if (prepared) void prepared.catch(recover)
    else map = new T.TextureLoader().load(url, undefined, undefined, recover)
  } else map = new T.TextureLoader().load(url)
  return map
}

// Upper-left, upper-right, lower-right, lower-left in the original image.
// Assign a stable crop per window instead of repeating one strip of glazing.
const sashWindows = [
  [315, 726, 438, 721, 427, 952, 300, 956],
  [556, 713, 687, 708, 688, 949, 551, 952],
  [567, 428, 683, 418, 684, 588, 565, 596],
  [809, 406, 934, 393, 942, 568, 813, 579],
  [340, 451, 450, 442, 442, 604, 331, 609],
]
const casements = [
  [807, 428, 875, 406, 877, 500, 806, 518],
  [683, 601, 742, 587, 743, 681, 682, 694],
  [1086, 531, 1153, 517, 1157, 630, 1089, 640],
  [807, 569, 877, 552, 881, 659, 809, 670],
  [1090, 710, 1158, 702, 1161, 841, 1094, 845],
]
function sash(large: boolean) {
  const map = photo(large ? '/market-photo/guildhall.webp' : '/market-photo/12.webp')
  const samples = large ? casements : sashWindows
  const uv = (p: number[]) => new T.Vector4(p[0] / mapW, 1 - p[1] / mapH, p[2] / mapW, 1 - p[3] / mapH)
  const mapW = large ? 1769 : 1280,
    mapH = large ? 1224 : 1707
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.38, metalness: 0.11, envMapIntensity: 1.15 })
  mat.onBeforeCompile = (shader) => {
    useStreetLevel(shader)
    shader.uniforms.topEdge = { value: samples.map((q) => uv(q)) }
    shader.uniforms.bottomEdge = { value: samples.map((q) => uv([q[6], q[7], q[4], q[5]])) }
    shader.uniforms.nightGlow = nightGlow
    shader.vertexShader =
      `uniform vec4 topEdge[5],bottomEdge[5]; varying float bulb; varying vec2 sashUv;\n` +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
      #include <uv_vertex>
      bulb = fract(52.982 * fract(dot(instanceMatrix[3].xyz,vec3(.06711,.00583,.0147))));
      int tile = min(4,int(5.*bulb));
      sashUv=uv;
      vec4 edges = mix(bottomEdge[tile],topEdge[tile],uv.y);
      vMapUv = mix(edges.xy,edges.zw,uv.x);
    `
      )
    shader.fragmentShader =
      'varying float bulb; varying vec2 sashUv; uniform float nightGlow;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      float pane=1.-smoothstep(.43,.75,sampledDiffuseColor.r);
      ${windowReflection}
      totalEmissiveRadiance+=pane*skyReflection*.59;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.24,.64,.12))),.36);
      diffuseColor.rgb*=.47+.56*fract(bulb*17.3);
      // Let light through the individual panes. Retain the meeting rails
      // and curtain shadows even when the photograph is in a dark crop.
      vec2 frame=abs(sashUv-.5);
      vec2 paneUv=sashUv*vec2(2.,4.);
      vec2 grid=abs(fract(paneUv)-.5);
      vec2 aa=fwidth(paneUv)*.5+.001;
      vec2 bars=1.-smoothstep(.474-aa,.474+aa,grid);
      float glazing=bars.x*bars.y*(1.-smoothstep(.419,.466,max(frame.x,frame.y)));
      float draw=.18+.225*fract(bulb*17.);
      float curtain=mix(1.,.32+.11*sin(91.*sashUv.x),smoothstep(draw-.02,draw+.08,frame.x));
      float room=curtain*glazing*(.39+.61*sashUv.y)*(.39+.53*bulb);
      totalEmissiveRadiance+=nightGlow*step(.63,fract(bulb*13.))*pane*vec3(1.,.36+bulb*.23,.145)*room;
    `
      )
  }
  return mat
}

// Look through a shared plate-glass shopfront into a photographed interior.
// Project from the viewer through the pane to a plane behind it, so the
// furniture shifts behind the physical mullions as the player walks past.
export const rooms: ReadonlyMap<string, string> = new Map([
  ['cafeWindow', '/materials/comfy_cafe.jpg'],
  ['shopWindow', '/materials/decor_shop.jpg'],
  ['phoneWindow', '/materials/phone_shop.jpg'],
  ['restaurantWindow', '/materials/warm_restaurant.hdr'],
  ['retailWindow', '/materials/gear_store.hdr'],
])
function hdrInterior(file: string) {
  const cached = maps.get(file)
  if (cached) return cached
  const tex = new RGBELoader().load(file)
  tex.wrapS = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.anisotropy = 4
  tex.userData.shared = true
  maps.set(file, tex)
  return tex
}
function shopInterior(file: string) {
  // Prepared backdrops already include the fixed exposure. Keep the glass
  // reflection, parallax and day/night tint live in both paths.
  const exposure = textureURL(file) === file ? (roomExposures[file] ?? 0) : 0
  const map = exposure ? hdrInterior(file) : photo(file, 'interior')
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.26, metalness: 0.13, envMapIntensity: 1.08 })
  mat.onBeforeCompile = (shader) => {
    useStreetLevel(shader)
    shader.uniforms.nightGlow = nightGlow
    shader.uniforms.roomExposure = { value: exposure }
    shader.vertexShader =
      'varying vec3 roomRay;varying float section;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
      #include <uv_vertex>
      vec3 center=instanceMatrix[3].xyz;
      vec3 lateral=normalize(instanceMatrix[0].xyz);
      vec3 front=normalize(instanceMatrix[2].xyz);
      vec3 pos=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 through=normalize(pos-cameraPosition);
      vec2 panel=vec2(dot(pos-center,lateral),pos.y-center.y);
      vec2 ray=vec2(dot(through,lateral),through.y);
      roomRay=vec3(panel+1.36*ray,2.75);
      section=fract(dot(center.xz,vec2(8.568,3.561)));
    `
      )
    shader.fragmentShader =
      'varying vec3 roomRay; varying float section; uniform float nightGlow,roomExposure;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      vec3 dir=normalize(roomRay);
      vec2 st=vec2(section+atan(dir.x,dir.z)/6.283185,.48+asin(dir.y)/3.14159);
      // Previews inherit the symmetric crop. Original 2:1 panoramas
      // keep the same coordinates on retry and in standalone tools.
      vec2 roomSize=vec2(textureSize(map,0));
      st.y=.5+(st.y-.5)*(.5*roomSize.x/roomSize.y);
      vec4 room=texture2D(map,st);
      if(roomExposure>0.) {
        vec3 radiance=room.rgb*roomExposure;
        room.rgb=radiance/(.82+radiance);
      }
      // The recessed display is lit separately from the street. Preserve
      // each shop's individual glazing tint, even on the emissive pass.
      totalEmissiveRadiance+=room.rgb*mix(diffuseColor.rgb,vec3(1.),.22)*(.58+nightGlow*.94);
      diffuseColor*=room*.43;
    `
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       ${windowReflection}
       totalEmissiveRadiance+=skyReflection*(.52+.6*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.));`
    )
  }
  return mat
}
export const riverTime = { value: 0 }
export const nightGlow = { value: 0 }
export const wetness = { value: 0 }
export const probeScale = { value: 1 }
// The dark interior colour should not tint the reflection from the outside
// surface. Reuse the Cambridge HDR probe and soften its brightest highlights.
const windowReflection = `
  #ifdef ENVMAP_TYPE_CUBE_UV
    // The probe was shot in a wide court. Remap its skyline to the taller
    // elevation angle of the opposite terraces in the narrow shopping lanes.
    vec3 glassRay=inverseTransformDirection(reflect(-normalize(vViewPosition), normal),viewMatrix);
    vec3 glassPos=cameraPosition-vViewPosition*mat3(viewMatrix);
    float lane=1.-smoothstep(5.,11.,aboveStreet);
    glassRay.y*=mix(.86,.49,lane);
    vec3 reflected=textureCubeUV(envMap,envMapRotation*normalize(glassRay),.045).rgb*envMapIntensity;
    vec3 skyReflection=.275*reflected/(1.+.57*reflected);
  #else
    vec3 skyReflection=vec3(0.);
  #endif
`
function exteriorGlass() {
  const mat = new T.MeshStandardMaterial({ metalness: 0.24, roughness: 0.155, envMapIntensity: 1.13 })
  mat.onBeforeCompile = (shader) => {
    useStreetLevel(shader)
    // Choose the blind once per pane. A world-space cell edge must
    // never cut a blind in half when looking through a window at zoom.
    const choice = 'varying float blind;\n'
    shader.vertexShader =
      choice +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 paneOrigin=(modelMatrix*instanceMatrix[3]).xyz;
        blind=step(.48,fract(floor(paneOrigin.y*.302)*.723+
                       floor((paneOrigin.x+paneOrigin.z)*.12)*.614));
      #else
        blind=0.;
      #endif`
      )
    shader.uniforms.probeScale = probeScale
    shader.fragmentShader = choice + 'uniform float probeScale;\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      ${windowReflection}
      #ifdef ENVMAP_TYPE_CUBE_UV
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        float wall=1.-smoothstep(.1,.42,abs(inverseTransformDirection(normal,viewMatrix).y));
        float lintel=fract(glassPos.y*.302);
        float stop=1.-smoothstep(.004,.009,fwidth(glassPos.y)*.22);
        // Keep repeated slats horizontal across a sloping frontage.
        float upperPane=wall*blind*smoothstep(3.66,4.44,aboveStreet);
        float slat=.49+.51*smoothstep(.19,.67,fract(glassPos.y*18.));
        // Recessed Venetian blinds, fading out before they alias.
        float curtain=upperPane*(.23+.57*smoothstep(.16,.66,lintel));
        diffuseColor.rgb*=1.-.49*curtain;
        // The blinds follow the weather. Only sampled reflections need HDR decoding.
        totalEmissiveRadiance+=curtain*vec3(.115,.098,.079)*mix(.71,slat,stop)*(envMapIntensity/probeScale);
        totalEmissiveRadiance+=skyReflection*(.87+edge*1.7);
      #endif`
    )
  }
  return mat
}
function leadedGlass() {
  const mat = new T.MeshStandardMaterial({ metalness: 0.54, roughness: 0.23, envMapIntensity: 1.47 })
  mat.onBeforeCompile = (shader) => {
    useStreetLevel(shader)
    shader.uniforms.nightGlow = nightGlow
    shader.fragmentShader =
      'uniform float nightGlow;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      vec3 world=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
      vec2 p=vec2((world.x+world.z)*5.15,world.y*3.84);
      vec2 diagonal=vec2(p.x+p.y,p.x-p.y);
      vec2 grid=abs(fract(diagonal)-.5);
      vec2 fw=fwidth(diagonal);
      vec2 lead=1.-smoothstep(.42-.5*fw,.51+.5*fw,grid);
      float pattern=mix(lead.x*lead.y,.84,smoothstep(.18,1.,fw.x+fw.y));
      float grain=fract(52.982*fract(dot(floor(diagonal),vec2(.06711,.00583))));
      vec3 jewel=mix(vec3(.22,.40,.81),vec3(.94,.32,.105),smoothstep(.2,.8,grain));
      vec3 glass=mix(vec3(.68,.53,.26),jewel,abs(sin(p.y*.25)*cos(p.x*.46)));
      ${windowReflection}
      totalEmissiveRadiance+=skyReflection*pattern*(.41+.42*grain);
      totalEmissiveRadiance+=nightGlow*glass*(.12+.53*grain)*pattern;
      diffuseColor.rgb*=pattern*(.78+grain*.48);
    `
      )
  }
  return mat
}
// A shallow drift at the foot of the timber rail on the Backs. Draw a
// single cutout for the whole strip so individual leaves cost no draws.
function leafLitter() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 192
  const ctx = canvas.getContext('2d')!
  let seed = 44127
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const ochre = ['#665035', '#9b702d', '#ab863d', '#bca25c', '#948449', '#897746', '#574a2f']
  for (let i = 0; i < 1170; i++) {
    const u = next() * canvas.width
    const drift = Math.sin(u * 0.017) + Math.sin(u * 0.039)
    if (next() > 0.66 + 0.25 * drift) continue
    const size = 3 + next() * 9
    ctx.save()
    ctx.translate(u, 7 + Math.pow(next(), 2.55) * (142 + 18 * drift))
    ctx.rotate(next() * 6.283)
    ctx.scale(size, size * (0.42 + 0.45 * next()))
    ctx.beginPath()
    ctx.moveTo(-1, 0)
    ctx.lineTo(-0.67, -0.41)
    ctx.lineTo(-0.13, -0.39)
    ctx.lineTo(0.4, -0.72)
    ctx.lineTo(0.34, -0.26)
    ctx.lineTo(0.99, 0.05)
    ctx.lineTo(0.17, 0.23)
    ctx.lineTo(-0.14, 0.62)
    ctx.lineTo(-0.64, 0.35)
    ctx.closePath()
    ctx.fillStyle = ochre[Math.floor(next() * ochre.length)]
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-1.42, 0)
    ctx.lineTo(0.65, 0.01)
    ctx.strokeStyle = '#503b24'
    ctx.lineWidth = 0.109
    ctx.stroke()
    ctx.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, roughness: 0.99, alphaTest: 0.37 })
}
// Two fans of blades side by side: fine grass, then stems with flower spikes.
// Plain pixels are enough for a small clump, and the tint gives the colour.
function bladeFans() {
  const cached = maps.get('blades')
  if (cached) return cached
  const size = 256,
    data = new Uint8Array(size * size * 4).fill(205)
  for (let i = 3; i < data.length; i += 4) data[i] = 0
  for (let i = 0; i < 48; i++) {
    const spike = i >= 28,
      n = spike ? i - 28 : i,
      // Steps of the golden section keep the blades from bunching.
      turn = ((n * 0.618) % 1) - 0.5,
      tall = size * (0.62 + 0.36 * ((n * 0.377) % 1)),
      foot = (spike ? 192 : 64) + turn * 14
    for (let y = 0; y < tall; y++) {
      const t = y / tall,
        head = spike && t > 0.7,
        x = foot + turn * (spike ? 78 : 104) * t ** 1.4,
        half = head ? 2.1 + 0.7 * Math.sin(y * 0.8) : spike ? 0.8 : 2 * (1 - t) ** 0.6,
        bright = spike && !head ? 130 : 175 + 80 * ((n * 0.71) % 1)
      for (let u = Math.round(x - half); u <= x + half; u++) {
        const at = (y * size + u) * 4
        data.fill(bright, at, at + 3)
        data[at + 3] = 255
      }
    }
  }
  const map = new T.DataTexture(data, size, size)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.userData.shared = true
  map.needsUpdate = true
  maps.set('blades', map)
  return map
}
// Three reads green for packed ORM textures. These individual scans use R8.
// Leave Three's shared chunks and all other materials unchanged.
const scanRoughness = T.ShaderChunk.roughnessmap_fragment.replace('texelRoughness.g', 'texelRoughness.r')
function useScanRoughness(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', scanRoughness)
}

class ScanMaterial extends T.MeshStandardMaterial {
  override onBeforeCompile: T.Material['onBeforeCompile'] = useScanRoughness

  // Three normally drops shader hooks on clone, which would read a zero
  // green channel. Keep the matching surface program along with these maps.
  override copy(source: T.MeshStandardMaterial) {
    super.copy(source)
    this.onBeforeCompile = source.onBeforeCompile
    this.customProgramCacheKey = source.customProgramCacheKey
    return this
  }
}

export function surface(name: string, instanced = false): T.Material {
  if (name === 'pitt')
    return new T.MeshStandardMaterial({ map: photo('/memorials/pitt.jpg'), roughness: 0.68, metalness: 0.16 })
  if (name === 'marlowe' || name === 'hitcham')
    return new T.MeshStandardMaterial({ map: photo('/memorials/' + name + '.jpg'), roughness: 0.83 })
  if (name === 'xuLeaves')
    return new T.MeshStandardMaterial({
      map: photo('/vegetation/vegetation_tree_branch_30.png'),
      alphaTest: 0.44,
      roughness: 0.87,
    })
  if (name === 'blades')
    return new T.MeshStandardMaterial({ map: bladeFans(), roughness: 0.94, alphaTest: 0.32 })
  if (name === 'xuMosaic') return xuMosaic()
  if (name === 'xuGravel') {
    const grit = surface('aggregate') as T.MeshStandardMaterial
    grit.color.setRGB(2.38, 2.12, 1.94)
    return grit
  }
  if (name === 'kingArt') return paintedPanels()
  if (name === 'litter') return leafLitter()
  if (name === 'graniteFan') {
    // Segmental arcs on Senate House Hill. Lay the sett scan on a single
    // grid through both bends and the triangular forecourt. Use the same
    // curved coordinates for joints, relief and reflected light.
    const m = surface('setts') as T.MeshStandardMaterial
    m.color.setRGB(1.04, 1.14, 1.46)
    m.normalScale.setScalar(0.85)
    const finish = m.onBeforeCompile
    m.onBeforeCompile = (shader, gl) => {
      finish(shader, gl)
      shader.uniforms.grit = { value: texture('asphalt') }
      shader.fragmentShader =
        'uniform sampler2D grit;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        vec2 plaza=(vec4(-vViewPosition,1.)*viewMatrix).xz+cameraPosition.xz;
        vec2 run=mat2(.994,.106,-.106,.994)*plaza;
        float offset=mod(run.x+.91,1.82)-.91;
        float curve=sqrt(1.94-offset*offset)-1.394;
        float chips=texture2D(grit,plaza*.55).g;
        vec2 fanUV=(run+vec2(0.,curve)+vec2(.013,-.016)*(chips-.24))/2.98;
        #define vMapUv fanUV
        #define vRoughnessMapUv fanUV
        #define vNormalMapUv fanUV
        #include <map_fragment>
        diffuseColor.rgb*=clamp(.61+1.45*chips,.51,1.43);
      `
        )
    }
    m.customProgramCacheKey = () => name
    return m
  }
  // Brindle blocks in the traffic lane get a darker wheel track either side
  // of the crown. The pale sawn / riven York stone is laid across the paths.
  // Use the shared PBR maps with a second, independent scale of surface dirt.
  if (name === 'brindle' || name === 'york' || name === 'wornFlags') {
    const traffic = name === 'brindle'
    const m = surface(traffic ? 'herringbone' : 'flags') as T.MeshStandardMaterial
    const finish = m.onBeforeCompile
    m.normalScale.setScalar(traffic ? 0.43 : 0.34)
    m.onBeforeCompile = (shader, gl) => {
      finish(shader, gl)
      shader.uniforms.fines = { value: texture('asphalt') }
      if (!traffic) shader.fragmentShader = '#define YORKSTONE\n' + shader.fragmentShader
      if (name === 'wornFlags') {
        shader.fragmentShader = shader.fragmentShader
          .replace(
            'vec2 pavement=vMapUv;',
            `
          float wearGrain=texture2D(fines,vMapUv*.53).g;
          vec2 pavement=vMapUv+vec2(.052,-.036)*(wearGrain-.23);
        `
          )
          .replace('vec2 aa=clamp(fwidth(pavement)', 'vec2 aa=clamp(fwidth(vMapUv)')
          .replace('edgeDist-.0015', 'edgeDist-.0045')
          .replace(
            'normal=normalize(tbn*relief);',
            `
             float dish=1.-smoothstep(.09,.61,abs(vMapUv.x)+.21*(wash-.25));
             diffuseColor.rgb*=1.-(.22+.25*wetness)*dish;
             roughnessFactor=mix(roughnessFactor,.105,dish*wetness);
             relief.xy*=1.-dish*wetness*.86;
             normal=normalize(tbn*relief);
          `
          )
      }
      shader.fragmentShader =
        'uniform sampler2D fines;\n' +
        shader.fragmentShader.replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
        float rub=texture2D(fines,spot*.29).g;
        float wash=texture2D(fines,spot*.064).g;
        diffuseColor.rgb*=clamp(.59+rub*1.1+wash*.65,.69,1.3);
        ${
          traffic
            ? `
        float track = 1.-smoothstep(.05,.37,abs(abs(vMapUv.x*2.)-.86+wash*.13));
        diffuseColor.rgb*=vec3(1.03,1.,1.02)*(1.-track*.22);
        roughnessFactor=mix(roughnessFactor,.72,.57*(1.-wetness));`
            : `
        diffuseColor.rgb*=mix(vec3(.85,.87,.94),vec3(1.12,1.05,.91),smoothstep(.08,.32,wash));`
        }
        `
        )
    }
    m.customProgramCacheKey = () => name
    return m
  }
  if (name === 'schools' || name === 'caius')
    return new T.MeshStandardMaterial({
      map: photo(skyline[name]),
      roughness: 0.81,
      color: new T.Color().setScalar(name === 'schools' ? 1.64 : 0.86),
    })
  if (name === 'senate')
    return new T.MeshStandardMaterial({
      map: photo(skyline.senate),
      roughness: 0.78,
      color: new T.Color().setScalar(0.91),
    })
  if (name === 'stmary')
    return new T.MeshStandardMaterial({
      map: photo(skyline.stmary),
      roughness: 0.71,
      envMapIntensity: 0.79,
    })
  if (name === 'guild')
    return new T.MeshStandardMaterial({
      map: photo('/market-photo/guildhall.webp'),
      roughness: 0.82,
      color: new T.Color().setScalar(1.33),
    })
  const room = rooms.get(name)
  if (room) return shopInterior(room)
  // A thin outer pane over physical displays. Reflect the environment
  // more strongly at grazing angles without writing over the opaque room.
  if (name === 'plateGlass') {
    const pane = new T.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      roughness: 0.109,
      metalness: 0.27,
      envMapIntensity: 1.42,
    })
    pane.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float edgeReflection = pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.);
         diffuseColor.a = .115 + .52*edgeReflection;
         #include <opaque_fragment>`
      )
    }
    return pane
  }
  if (name === 'leaded') return leadedGlass()
  if (name === 'sash' || name === 'lattice') return sash(name === 'lattice')
  if (name === 'water') {
    const mat = new T.MeshStandardMaterial({ metalness: 0.68, roughness: 0.19, envMapIntensity: 1.4 })
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.riverTime = riverTime
      shader.fragmentShader =
        'uniform float riverTime;\n' +
        shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `
       vec2 pt=(vec4(-vViewPosition,1.)*viewMatrix).xz+cameraPosition.xz;
       float chop=sin(13.*pt.x+2.*sin(pt.y*4.+riverTime)+riverTime*1.4);
       float ripples=sin(6.*pt.x-18.*pt.y+chop*.66+riverTime);
       normal=normalize(normal+mat3(viewMatrix)*vec3(.012*chop,.0,.014*ripples));
      `
        )
    }
    return mat
  }
  if (name === 'grate' || name === 'perforated') {
    const m = new T.MeshStandardMaterial({ metalness: 0.55, roughness: 0.66 })
    m.customProgramCacheKey = () => name
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 channel;\n' +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
        channel=uv;`
        )
      s.fragmentShader =
        'varying vec2 channel;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          name === 'perforated'
            ? `#include <color_fragment>
        vec2 cell=channel*vec2(19.,23.);
        float blur=clamp(length(fwidth(cell))*.45,.01,.45);
        float aperture=smoothstep(.228-blur,.228+blur,length(fract(cell)-.5));
        diffuseColor.rgb*=mix(.064,1.,aperture);
        `
            : `#include <color_fragment>
        float run=channel.y*19.+channel.x*7.;
        float blur=clamp(fwidth(run)*.53,.01,.55);
        float slots=smoothstep(.208-blur,.208+blur,abs(fract(run)-.5));
        diffuseColor.rgb*=mix(.155,1.,slots);`
        )
    }
    return m
  }
  if (name === 'light') return new T.MeshBasicMaterial({ toneMapped: false })
  if (name === 'glass') return exteriorGlass()
  if (name === 'metal') return new T.MeshStandardMaterial({ metalness: 0.66, roughness: 0.46 })
  // A pale painted face retains the relief of the stock brick. Share
  // the scan and the same material program as other painted details.
  if (name === 'paintedStock') {
    return new ScanMaterial({
      roughness: 0.94,
      roughnessMap: texture('stock', 'rough'),
      normalMap: texture('stock', 'normal'),
      normalScale: new T.Vector2(0.64, 0.64),
      envMapIntensity: 0.84,
    })
  }
  if (name === 'enamel') {
    // Reflected sky over red paint, with a little of the cast texture
    // showing through the finish. Reuse the fine grain of a resident scan.
    return new ScanMaterial({
      metalness: 0.095,
      roughness: 0.46,
      roughnessMap: texture('stone', 'rough'),
      normalMap: texture('stone', 'normal'),
      normalScale: new T.Vector2(0.11, 0.11),
      envMapIntensity: 1.05,
    })
  }
  if (name === 'portland') {
    const stone = surface('stone', instanced) as T.MeshStandardMaterial
    stone.color.setRGB(1.65, 1.92, 2.42)
    return stone
  }
  if (name === 'marking' || name === 'aggregate' || name === 'tactile') {
    const mat = surface('asphalt') as T.MeshStandardMaterial
    const paint = name === 'marking'
    mat.color.setScalar(paint ? 1.08 : 1.22)
    const compile = mat.onBeforeCompile
    mat.onBeforeCompile = (s, gl) => {
      compile(s, gl)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        paint
          ? `
        // Treat the paired lines independently. Tiny exposed grains sit
        // inside larger scars along the road, in continuous world metres.
        vec2 markPos=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
        vec3 chips=texture2D(map, markPos*2.43).rgb;
        vec3 wornPaint=texture2D(map,mat2(.343,.18,-.18,.343)*markPos).rgb;
        float paintCover=smoothstep(.132,.29,chips.r*.59+wornPaint.g*.41);
        diffuseColor.rgb=mix(wornPaint*.42,diffuseColor.rgb,.2+.78*paintCover);
      `
          : `
        vec3 grain=texture2D(map,vMapUv*1.63).rgb;
        vec3 variation=texture2D(map,mat2(.263,-.138,.138,.263)*vMapUv).rgb;
        diffuseColor.rgb*=mix(grain,variation,.285);
      `
      )
      if (!paint) {
        // Use the warm aggregate program at crossings. A separate shader
        // used to block the walk on the first visible tactile slab.
        s.uniforms.tactilePaving = { value: name === 'tactile' }
        s.fragmentShader =
          'uniform bool tactilePaving;\n' +
          s.fragmentShader.replace(
            '#include <metalnessmap_fragment>',
            `
          #include <metalnessmap_fragment>
          if (tactilePaving) {
            vec2 tile=vMapUv*4.04*6.;
            vec2 bump=fract(tile)-.5;
            float blister=1.-smoothstep(.135,.202,length(bump));
            float resolved=1.-smoothstep(.07,.57,fwidth(tile.x)+fwidth(tile.y));
            diffuseColor.rgb*=1.+blister*resolved*(.22-3.26*(bump.x+bump.y));
          }
          `
          )
      }
    }
    mat.customProgramCacheKey = () => (paint ? 'marking' : 'aggregate')
    return mat
  }
  return scanSurface(name, instanced)
}

// The glazing on Bene’t Street joins the first view from Silver Street.
// Keep one compiled variant available without reserving any real image.
export function shopGlass(map: T.Texture) {
  const mat = new T.MeshStandardMaterial({ map })
  mat.onBeforeCompile = (s) => {
    s.uniforms.nightGlow = nightGlow
    s.vertexShader =
      'attribute float localY; varying float elevation;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nelevation=localY;')
    s.fragmentShader =
      'varying float elevation; uniform float nightGlow;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
 float glass=(1.-smoothstep(.05,.23,sampledDiffuseColor.g))*smoothstep(.35,.8,elevation)*(1.-smoothstep(2.9,3.7,elevation));
 roughnessFactor=mix(roughnessFactor,.23,glass);`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
 totalEmissiveRadiance+=nightGlow*glass*(diffuseColor.rgb+.054)*vec3(.95,.568,.264);`
        )
  }
  return mat
}

// Shader preparation happens before uploads start. Match the real scan's
// slots and shader hooks without issuing or caching any texture request.
export function flintProgram(placeholder: T.Texture) {
  return scanSurface('flint', true, placeholder)
}

function scanSurface(name: string, instanced: boolean, placeholder?: T.Texture) {
  const greenSetts = name === 'greenSetts'
  if (greenSetts) name = 'setts'
  if (!spans[name]) return new T.MeshStandardMaterial({ roughness: 0.86, metalness: 0.025 })
  const mat = new ScanMaterial({
    map: placeholder ?? texture(name),
    normalMap: placeholder ?? texture(name, 'normal'),
    roughnessMap: placeholder ?? texture(name, 'rough'),
    roughness: 0.96,
    normalScale: new T.Vector2(0.72, 0.72),
    envMapIntensity: 0.84,
  })
  if (name === 'pavers') mat.color.setRGB(2.04, 2.44, 2.89)
  if (name === 'herringbone') {
    mat.color.setRGB(1.38, 1.32, 1.45)
    mat.normalScale.setScalar(0.62)
  }
  if (name === 'flags') {
    mat.color.setRGB(2.24, 2.21, 2.26)
    mat.normalScale.setScalar(0.38)
  }
  if (name === 'stock') mat.color.setRGB(0.92, 1.03, 1.19)
  if (name === 'foliage') mat.normalScale.setScalar(0.6)
  // The painters shape the larger rolls of a pantiled roof.
  if (name === 'pantile') mat.normalScale.setScalar(0.45)
  if (name === 'rubble') mat.color.setRGB(2.27, 2.45, 2.81)
  if (name === 'plaster') {
    mat.color.setRGB(1.84, 1.96, 2.1)
    mat.normalScale.setScalar(0.34)
  }
  if (name === 'flint') {
    // Dark, rough nodules set into lighter lime mortar. Preserve relief
    // while reducing the strong orange cast of the source wall.
    mat.normalScale.setScalar(0.56)
    mat.color.setRGB(1.45, 1.59, 1.71)
  }
  if (['pavement', 'cobble', 'asphalt', 'pavers', 'herringbone', 'setts', 'flags'].includes(name)) {
    // Other stones differ only in maps and material uniforms. Reuse the
    // same program for their wear, shelter and rain calculations.
    mat.customProgramCacheKey = () =>
      greenSetts ? 'green-street-granite' : name === 'asphalt' || name === 'flags' ? 'paving-' + name : 'paving'
    mat.onBeforeCompile = (shader) => {
      useStreetLevel(shader, mat.userData.draped)
      shader.uniforms.wetness = wetness
      shader.uniforms.shelter = shelter
      shader.fragmentShader =
        'uniform float wetness; uniform sampler2D shelter;\n' +
        shader.fragmentShader.replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        // Dirt accumulates unevenly in the sheltered and exposed parts of a street.
        vec3 place=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec2 spot=place.xz;
        float worn=texture2D(roughnessMap,spot*.063).r;
        diffuseColor.rgb*=.82+.24*worn;
        float dust=texture2D(roughnessMap,spot*.791).r;
        // The shelter atlas covers just the original core. Fade at its
        // bounds so clamped edge texels don't streak into the countryside.
        vec2 shelterUv=(spot+450.)/840.;
        float rim=max(abs(shelterUv.x-.5),abs(shelterUv.y-.5));
        float edge=texture2D(shelter,shelterUv).r*(1.-smoothstep(.497,.5,rim))*(1.-smoothstep(.19,.49,abs(aboveStreet)));
        float dirt=edge*clamp(.81+.94*(dust-.6)+.47*(worn-.6),.38,1.42);
        diffuseColor.rgb*=1.-vec3(.51,.56,.62)*dirt;
        roughnessFactor=mix(roughnessFactor,.9,edge*.52);
        ${
          name === 'asphalt'
            ? `
        // Interrupt visible repeats in the tarmac scan with coarser
        // aggregate and weathering on a different axis and scale.
        vec3 gritTone=texture2D(map,mat2(.18,-.104,.104,.18)*spot).rgb;
        vec3 closeGrain=texture2D(map,spot*1.56).rgb;
        diffuseColor.rgb*=clamp(.55+gritTone*1.24+closeGrain*.71,.68,1.36);
        `
            : ''
        }
        float damp=wetness*(.49+.51*smoothstep(.37,.72,roughnessFactor+.38*(worn-.6)));
        diffuseColor.rgb *= 1.0-.39*damp;
        roughnessFactor=mix(roughnessFactor,.17,damp);
      `
        )
      if (name === 'flags') dressFlags(shader)
      else useScanRoughness(shader)
      if (greenSetts) {
        // Preserve the scanned joints, normals and drainage. Change mineral
        // colour by course and stone instead of repeating a blue-grey slab.
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
          #include <map_fragment>
          vec2 course = vMapUv*29.;
          float row = floor(course.y);
          vec2 tile = vec2(floor(course.x+.5*mod(row,2.)),row);
          float grain = fract(sin(dot(mod(tile,211.),vec2(37.223,12.719)))*4375.419);
          float fade = 1.-smoothstep(.18,1.,length(fwidth(course)));
          float joint = smoothstep(.025,.116,diffuseColor.g);
          // Groups of replacement stones and wheel wear break up the
          // uniform tint over the long view down to the bend.
          vec2 patchUv = mat2(.27,-.13,.13,.27)*vMapUv;
          float weather = texture2D(map,patchUv).g;
          float patchTone = smoothstep(.13,.34,weather);
          vec3 mixStone = mix(vec3(.74,.84,.94),vec3(1.21,1.01,.91),grain);
          float track = 1.-smoothstep(.025,.124,abs(abs(vMapUv.x)-.228));
          diffuseColor.rgb *= mix(vec3(1.),mixStone,fade*joint)
            * mix(vec3(.76,.73,.68),vec3(1.15,1.18,1.26),patchTone)
            * (1.+.14*track);
        `
        )
      }
    }
  } else if (name === 'grass' && !instanced) {
    mat.onBeforeCompile = (shader) => {
      useScanRoughness(shader)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 lawn=vMapUv;
        vec3 field=texture2D(map,lawn).rgb;
        vec3 shade=texture2D(map,mat2(.084,.16,-.16,.084)*lawn).rgb;
        vec3 broad=texture2D(map,vec2(lawn.y,-lawn.x)*.051).rgb;
        float stripe=abs(fract(dot(lawn,vec2(.367,.037)))-.5);
        float value=dot(mix(mix(field,shade,.31),broad,.22),vec3(.24,.67,.09));
        diffuseColor.rgb*=vec3(.68,.57,.48)*value*(1.+.135*smoothstep(.17,.31,stripe));
      `
      )
    }
  } else if (instanced) {
    // Each instance uses unit geometry. Scale the UVs by its actual edge
    // lengths so the brickwork has one physical size across the entire street.
    mat.onBeforeCompile = (shader) => {
      useStreetLevel(shader)
      useScanRoughness(shader)
      shader.vertexShader = shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
        #include <uv_vertex>
        vec3 edge=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 n=abs(normal);
        vec2 size=n.y>0.8 ? edge.xz : n.x>n.z ? edge.zy : edge.xy;
        vec2 uvMetres=(uv-0.5)*size+vec2(instanceMatrix[3].x+instanceMatrix[3].z,instanceMatrix[3].y);
        vMapUv=(mapTransform*vec3(uvMetres,1.)).xy;
        vNormalMapUv=vMapUv;
        vRoughnessMapUv=vMapUv;
      `
      )
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        diffuseColor.rgb*=mix(.48,1.,smoothstep(-.05,.95,aboveStreet+diffuseColor.r*.18));
        // The red brick scans are more saturated than aged Cambridge stock.
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.23,.67,.1))),.23);
      `
      )
    }
    mat.customProgramCacheKey = () => 'cambridge-metre-uv'
  }
  if (name === 'flint') {
    const compile = mat.onBeforeCompile
    mat.onBeforeCompile = (s, gl) => {
      compile(s, gl)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec3 stones = texture2D(map, vMapUv).rgb;
        float bed = 1.0 - smoothstep(.008, .046, stones.g);
        vec3 grey = vec3(.115) + .79 * stones.g + .18 * stones;
        diffuseColor.rgb *= mix(grey, vec3(.36,.333,.307),bed);
      `
      )
    }
    mat.customProgramCacheKey = () => 'flint-' + instanced
  }
  return mat
}

// Set out three different lengths of sawn flag in staggered 450 mm courses.
// Sample the stone away from the scan's square tile seams. Derivatives are
// taken before cutting the UVs, so neighbouring courses keep a stable mip.
function dressFlags(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <map_fragment>',
      `
    vec2 pavement=vMapUv;
    float course=floor(pavement.y/.45);
    float shift=fract(sin(mod(course,241.)*17.23)*1481.26);
    float across=pavement.x+shift*1.8;
    float slab=mod(across,1.8);
    float start=slab<.61?0.:slab<1.06?.61:1.06;
    float span=slab<.61?.61:slab<1.06?.45:.74;
    float indexSeed=floor(across/1.8)+start+course*13.579;
    float grain=fract(sin(mod(indexSeed,437.)*2.337)*1737.4);
    vec2 size=vec2(span,.45);
    vec2 localStone=vec2(slab-start,mod(pavement.y,.45));
    vec2 tileSize=vec2(3.,2.);
    vec2 tile=floor(vec2(grain,fract(grain*7.61))*tileSize);
    vec2 stoneUV=(tile+.043+.914*localStone/size)/tileSize;
    vec2 dxStone=dFdx(pavement)*.914/(size*tileSize);
    vec2 dyStone=dFdy(pavement)*.914/(size*tileSize);
    vec3 chips=textureGrad(map,stoneUV,dxStone,dyStone).rgb;
    vec2 edgeDist=min(localStone,size-localStone);
    vec2 aa=clamp(fwidth(pavement)*.52,.0003,.11);
    vec2 edgeTone=smoothstep(-aa,aa+.004,edgeDist-.0015+(.11-chips.g)*.023);
    #ifdef YORKSTONE
      // Subdue the coarse granite grain of the shared scan on sandstone.
      // Keep the unfiltered joint profile and vary the tone of whole flags.
      chips=mix(vec3(.132,.107,.089),chips,.44+.12*grain);
    #endif
    float detailFade=1.-smoothstep(.011,.073,max(aa.x,aa.y));
    float seam=mix(1.,edgeTone.x*edgeTone.y,detailFade);
    float variation=mix(1.,.8+.36*grain,1.-smoothstep(.08,.46,max(aa.x,aa.y)));
    diffuseColor.rgb*=mix(chips,vec3(dot(chips,vec3(.25,.64,.11))),.58)*variation*mix(.22,1.,seam);
  `
    )
    .replace(
      '#include <roughnessmap_fragment>',
      `
    float roughnessFactor=roughness*(.5+.5*textureGrad(roughnessMap,stoneUV,dxStone,dyStone).r);
  `
    )
    .replace(
      '#include <normal_fragment_maps>',
      `
    vec3 relief=textureGrad(normalMap,stoneUV,dxStone,dyStone).xyz*2.-1.;
    relief.xy*=normalScale;
    relief.xy+=sign(localStone-.5*size)*(.32*detailFade)*(1.-edgeTone);
    normal=normalize(tbn*relief);
  `
    )
}
