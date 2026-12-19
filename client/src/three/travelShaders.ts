import { maxLights } from '../visitorTeleports'

// The street's colour and depth are already resolved in Optics.
export const travelLight = /* glsl */ `
uniform int lightCount;
uniform vec4 lights[${maxLights}];

// Sample the curved surface where the eye ray enters and leaves it. Light
// rises and falls in narrow strands that dissolve at different heights.
float threads(vec3 point, float t) {
  float angle = atan(point.x,point.z);
  float a = angle + .025*sin(5.*angle+point.y*1.4-t*4.);
  float high = .55+.26*cos(a*12.)+.14*sin(a*29.)+.09*sin(a*51.);
  float z = max(0.,point.y);
  float head = 3.65*smoothstep(-.025,.94,t);
  float up = 1.-smoothstep(head-.95,head+.45+high*.5,z);
  float height = (1.-smoothstep(.05,2.4+high*1.08,z)) * up;
  float strands = pow(.5+.5*sin(a*68.+sin(a*21.)*3.),8.);
  float shine = .068+.098*high+.29*strands*high;
  // Flecks of sunlight follow the moving edge in both directions.
  float cell = floor((angle+3.14159265)*6.3662);
  float seed = fract(sin(cell*127.1)*43758.5453);
  float offset = fract((angle+3.14159265)*6.3662)-.5+.13*sin(t*7.+seed*27.);
  float rise = (t*.86+seed*.83-.59)*2.95;
  vec2 spark = vec2(offset*.131,z-rise);
  float dust = exp(-dot(spark,spark*vec2(10300.,3200.))) + .16*exp(-dot(spark,spark*1540.));
  return (height*shine + dust*up*1.33*(1.-smoothstep(1.7,3.1,z))) * smoothstep(-.11,-.045,point.y);
}

vec3 reveal(vec3 rgb, vec3 p, vec4 arrival) {
  float t = min(1.,arrival.w);
  vec3 eye = world[3].xyz - arrival.xyz;
  vec3 ray = normalize(mat3(world)*p);
  float stop = length(p);
  vec3 surface = eye + ray*stop;
  float radius = .83 - .15*(1.-smoothstep(.0,.36,t)) + .045*t;
  // Leave space on the short side of a portrait shoulder camera.
  radius *= mix(.87,1.,smoothstep(.43,.80,texel.y/texel.x));
  float fade = smoothstep(.0,.20,t)*(1.-smoothstep(1.,1.4,arrival.w));

  // Warm, feathered spill on the real ground, including steps and slopes.
  float r = length(surface.xz);
  float rim = r-radius;
  float footprint = (1.-smoothstep(.04,.23,abs(surface.y))) *
    (.17*exp(-2.1*r*r)+.77*exp(-23.*abs(rim))+.13*exp(-.86*r*r)+.23*exp(-5.*abs(rim)));
  float glow = 0.;
  float a = max(.00001,dot(ray.xz,ray.xz));
  float mid = -dot(eye.xz,ray.xz)/a;
  float dist = length(eye.xz+ray.xz*mid);
  if(dist < radius+.29 && mid > -2.) {
    float span = sqrt(max(0.,(radius*radius-dist*dist)/a));
    float nearHit = mid-span, farHit = mid+span;
    // Opaque architecture and the avatar cut off the back wall.
    float front = smoothstep(0.,.16,nearHit)*smoothstep(.0,.05,stop-nearHit);
    float back = smoothstep(0.,.16,farHit)*smoothstep(.0,.05,stop-farHit);
    float inside = 1.-smoothstep(radius-.032,radius+.014,dist);
    vec3 q = eye + ray*nearHit;
    vec3 f = eye + ray*farHit;
    glow += inside * (front*threads(q,t)+back*threads(f,t)*.85);
    // Tangent rays catch a soft luminous edge, fading away toward the sky.
    float h = max(0.,eye.y+ray.y*mid);
    glow += front * (.50*exp(-44.*abs(dist-radius))+.14*exp(-8.*abs(dist-radius)))
      * (1.-smoothstep(.0,3.05,h)) * (1.-smoothstep(.0,1.25,h-3.25*smoothstep(.0,.92,t)));
  }
  // A camera inside the shaft sees a faint curtain at the edges.
  float exterior = smoothstep(.6,1.25,length(eye.xz));
  float periphery = smoothstep(.08,.57,length(screen-.5));
  glow *= mix(.17+.55*periphery,1.,exterior);
  float intensity = (glow+footprint) * fade * mix(1.,.42,night);
  vec3 pearl = mix(vec3(1.,.91,.73),vec3(1.,.994,.973),smoothstep(0.,.72,surface.y));
  return mix(rgb,pearl,1.-exp(-1.48*intensity)) + .21*intensity*pearl;
}
`
