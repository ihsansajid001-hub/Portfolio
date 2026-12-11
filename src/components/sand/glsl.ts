// 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence) + curl noise.
export const noise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 potential(vec3 p) {
  return vec3(snoise(p), snoise(p + vec3(31.4, -17.2, 9.1)), snoise(p + vec3(-8.3, 23.7, -41.9)));
}

// Divergence-free flow: particles swirl like sand in wind instead of jittering.
// Forward differences (4 samples instead of 6) keep the shader light enough
// to compile quickly on phones.
vec3 curl(vec3 p) {
  const float e = 0.12;
  vec3 p0 = potential(p);
  vec3 px = potential(p + vec3(e, 0.0, 0.0));
  vec3 py = potential(p + vec3(0.0, e, 0.0));
  vec3 pz = potential(p + vec3(0.0, 0.0, e));
  float x = (py.z - p0.z) - (pz.y - p0.y);
  float y = (pz.x - p0.x) - (px.z - p0.z);
  float z = (px.y - p0.y) - (py.x - p0.x);
  return vec3(x, y, z) / e;
}
`;

export const vertex = /* glsl */ `
${noise}
attribute vec3 aS1;
attribute vec3 aS2;
attribute vec3 aS3;
attribute vec3 aS4;
attribute float aRand;
attribute float aShade;

uniform vec2 uLook;    // where Zeus is looking (smoothed cursor, -1..1)
uniform vec3 uHead;    // his neck: pivot for the head turn
uniform float uSurge;  // height of the energy band rising through him
uniform float uFlash;  // lightning flash, 0..1
uniform mat3 uTilt;    // galaxy tilt
uniform float uTime;
uniform float uFrom;     // the shape the grains are leaving
uniform float uTo;       // the shape they are forming
uniform float uMix;      // 0..1 progress between them
uniform float uIntro;     // 0..1: light flowing down Zeus at page load
uniform float uHero;      // 0 = intro (centered, glowing), 1 = in his hero spot
uniform float uReveal;    // lightning flash during the intro (shows his silhouette)
uniform vec3 uIntroOff;
uniform float uIntroScl;
uniform float uSize;
uniform float uPixel;
uniform vec3 uOff[5];
uniform float uScl[5];
uniform vec3 uMouse;
uniform float uMouseOn;

varying float vAlpha;
varying float vRand;
varying float vTravel;
varying float vGlow;
varying float vNeb;

// Zeus, alive: he breathes, the wind moves his hair and beard,
// and his head turns on his neck to look at the cursor.
vec3 zeusLive(vec3 p) {
  float head = smoothstep(uHead.y - 0.2, uHead.y + 0.25, p.y);

  // breathing: chest and shoulders rise and widen a touch
  float br = sin(uTime * 1.2) * 0.5 + 0.5;
  float torso = smoothstep(-1.8, 0.0, p.y) * (1.0 - head);
  p.y += torso * br * 0.03;
  p.x = uHead.x + (p.x - uHead.x) * (1.0 + torso * br * 0.01);

  // wind through hair and beard: strands stream and ripple
  float strand = head * (0.35 + 0.65 * aRand);
  p.x += sin(uTime * 1.6 + p.y * 5.0 + aRand * 6.2831) * 0.035 * strand - 0.02 * strand;
  p.y += cos(uTime * 1.25 + p.x * 4.0 + aRand * 3.0) * 0.018 * strand;

  // head turn (yaw) and nod (pitch) around the neck
  vec3 q = p - uHead;
  float yaw = uLook.x * 0.6 * head;
  float pitch = -uLook.y * 0.28 * head;
  float cy = cos(yaw), sy = sin(yaw);
  q = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z);
  float cp = cos(pitch), sp = sin(pitch);
  q = vec3(q.x, cp * q.y - sp * q.z, sp * q.y + cp * q.z);
  return q + uHead;
}

vec3 shapeAt(int i) {
  vec3 p = i == 0 ? zeusLive(position) : position;
  if (i == 1) {
    // nebula as trapped fire: the gas keeps churning and rising, and
    // tongues of flame surge outward along the arc as if trying to break
    // free, then get pulled back in. Slow and heavy, never frantic.
    vec3 q = aS1;
    float T = uTime;
    vec2 d = q.xy - vec2(0.7, -0.1);           // from the crescent's centre
    float r = length(d);
    vec2 dir = d / max(r, 0.001);
    float ang = atan(d.y, d.x);
    // a pressure wave that builds and releases (~14 s)
    float beat = 0.5 + 0.5 * sin(T * 0.45);
    // tongues travel along the arc; each grain joins with its own delay
    float tongue = pow(0.5 + 0.5 * sin(ang * 5.0 - T * 0.55 + aRand * 1.2), 4.0);
    float burst = pow(0.5 + 0.5 * sin(ang * 2.0 + T * 0.31), 6.0); // a rarer, bigger lunge
    float outer = smoothstep(1.4, 2.6, r);
    q.xy += dir * outer * (tongue * (0.08 + 0.22 * beat) + burst * 0.26) * (0.6 + 0.6 * aRand);
    // the strands slide along the arc and back, like flame flowing
    vec2 along = vec2(-dir.y, dir.x);
    q.xy += along * 0.07 * sin(T * 0.35 + r * 2.5 + aRand * 0.8);
    // churning, rising flow — gentle, so the crescent keeps its shape
    // (plain noise, not curl: this code is compiled twice, once per morph end)
    q += potential(q * 0.6 + vec3(0.0, -T * 0.14, T * 0.05)) * (0.09 + 0.05 * beat);
    q.y += 0.025 * sin(T * 0.9 + q.x * 2.6 + aRand * 6.28); // licking flicker
    q.z += 0.12 * sin(q.y * 1.3 + T * 0.3);
    float a = 0.08 * sin(T * 0.09);
    float c = cos(a), s = sin(a);
    q = vec3(c * q.x - s * q.y, s * q.x + c * q.y, q.z);
    float yw = 0.18 * sin(T * 0.07) - 0.1;
    float cy = cos(yw), sy = sin(yw);
    p = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z);
  }
  else if (i == 2) {
    // thunderbolt: tilted like it's being hurled, swaying slightly,
    // and the haze crackles (grains flick around their place)
    vec3 q = aS2;
    q.xy += vec2(sin(uTime * 9.0 + aRand * 40.0), cos(uTime * 7.0 + aRand * 31.0)) * 0.012;
    float rl = -0.38 + 0.04 * sin(uTime * 0.4);
    float cr = cos(rl), sr = sin(rl);
    q = vec3(cr * q.x - sr * q.y, sr * q.x + cr * q.y, q.z);
    float yw = 0.25 * sin(uTime * 0.25);
    float cy = cos(yw), sy = sin(yw);
    p = vec3(cy * q.x + sy * q.z, q.y, -sy * q.x + cy * q.z);
  }
  else if (i == 3) {
    // orbits: the whole atom spins steadily around its vertical axis
    float a = uTime * 0.45;
    float c = cos(a), s = sin(a);
    p = vec3(c * aS3.x + s * aS3.z, aS3.y, -s * aS3.x + c * aS3.z);
  }
  else if (i == 4) {
    // galaxy: spins slowly anti-clockwise in its own plane, then tilts
    // toward the viewer. Inner grains orbit a little faster than outer ones.
    float r = length(aS4.xz);
    float a = uTime * (0.07 + 0.05 / (0.6 + r));
    float c = cos(a), s = sin(a);
    p = uTilt * vec3(c * aS4.x + s * aS4.z, aS4.y, -s * aS4.x + c * aS4.z);
  }
  // Zeus starts centered (intro) and glides to his hero spot
  if (i == 0) return p * mix(uIntroScl, uScl[0], uHero) + mix(uIntroOff, uOff[0], uHero);
  return p * uScl[i] + uOff[i];
}

// How much of shape k is showing (from shape i, to shape j, progress ff)
float wOf(int k, int i, int j, float ff) {
  if (i == j) return i == k ? 1.0 : 0.0;
  return (i == k ? 1.0 - ff : 0.0) + (j == k ? ff : 0.0);
}

void main() {
  // Morph straight from one shape to another, never through the ones between
  int i = int(uFrom + 0.5);
  int j = int(uTo + 0.5);
  float f = clamp(uMix, 0.0, 1.0);

  // Each grain leaves at a slightly different moment: the shape "erodes"
  float ff = smoothstep(0.0, 1.0, clamp((f - aRand * 0.45) / 0.55, 0.0, 1.0));
  vec3 p = mix(shapeAt(i), shapeAt(j), ff);
  float travel = sin(ff * 3.14159);

  // Intro: in the dark, light flows down Zeus from the top of his head.
  // Grains below the light front are unlit (invisible) and settle into
  // place as it passes over them.
  float front = mix(2.75, -3.0, uIntro);
  float intro = smoothstep(front - 0.05, front + 0.6, position.y + aRand * 0.35);
  p.y -= (1.0 - intro) * 0.3;
  travel = max(travel, (1.0 - intro) * 0.6 * (1.0 - min(uReveal * 3.0, 1.0)));
  float frontGlow = exp(-pow((position.y - front) * 3.2, 2.0)) * step(uIntro, 0.999);

  // Wind: always a gentle drift, a full storm while travelling
  // (a soft, flowing gust while travelling, not a violent storm)
  vec3 c = curl(p * 0.28 + vec3(0.0, uTime * 0.06, uTime * 0.03));
  p += c * (0.008 + 0.01 * aRand + travel * (0.45 + 0.25 * aRand));
  p.y += travel * travel * (aRand - 0.35) * 0.35;

  // Cursor pushes grains aside, they flow back
  vec2 d = p.xy - uMouse.xy;
  float dist = length(d);
  p.xy += normalize(d + 1e-4) * uMouseOn * smoothstep(0.75, 0.0, dist) * 0.3;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.55 + aRand * 0.9) * uPixel * (11.0 / -mv.z);
  gl_Position = projectionMatrix * mv;

  // Soften the bottom edge of the bust while it is on screen
  float zW = wOf(0, i, j, ff);
  float bustFade = mix(1.0, smoothstep(-2.3, -1.0, position.y), zW);
  vAlpha = smoothstep(18.0, 6.0, -mv.z) * (0.8 + 0.5 * aRand) * bustFade;

  // Zeus only: grains carry the statue's light and shadow (sculpted look),
  // and a band of energy rises through him before each lightning flash
  // Sheet only: the far side fades into the dark, which sells the depth
  float w1 = wOf(1, i, j, ff);
  vNeb = w1; // nebula grains take fiery colours, and burn brighter
  // each grain flickers like an ember, and the whole fire glows brighter
  // as the pressure builds
  float flick = 0.75 + 0.45 * sin(uTime * 2.6 + aRand * 40.0) + 0.25 * sin(uTime * 0.45);
  vAlpha *= 1.0 + w1 * (0.7 * flick);

  float z0 = zW;
  vAlpha *= mix(1.0, mix(0.22, 1.35, aShade), z0);
  float band = exp(-pow((position.y - uSurge) * 2.6, 2.0));
  vGlow = z0 * intro * (band * (0.5 + 0.7 * aShade) + uFlash * (0.35 + 0.65 * aRand));
  // intro: the lit statue glows and breathes, brightest at the light front,
  // and calms down as he moves to his place
  float ember = (1.0 - uHero) * (0.32 + 0.12 * sin(uTime * 2.4)) * (0.4 + 0.8 * aShade);
  vGlow += z0 * (ember * intro + frontGlow * 0.9);
  // lightning in the dark lights his whole silhouette for an instant
  vGlow += z0 * uReveal * (1.0 - intro) * (0.6 + 0.6 * aShade);
  vAlpha *= max(intro, uReveal * (0.35 + 0.75 * aShade));
  vRand = aRand;
  vTravel = travel;
}
`;

export const fragment = /* glsl */ `
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uOpacity;
varying float vAlpha;
varying float vRand;
varying float vTravel;
varying float vGlow;
varying float vNeb;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.05, d);
  vec3 col = mix(uColA, uColB, clamp(step(0.86, vRand) + vTravel * 0.6, 0.0, 1.0));
  // nebula: glowing magenta, violet and electric blue gas, a few white stars
  vec3 neb = vRand < 0.45 ? vec3(1.0, 0.2, 0.55)
           : vRand < 0.7 ? vec3(0.62, 0.3, 1.0)
           : vRand < 0.94 ? vec3(0.28, 0.62, 1.0)
           : vec3(1.0, 0.96, 0.9);
  col = mix(col, neb * 1.5, vNeb);
  // electric charge: grains flare white-blue
  col = mix(col, vec3(0.8, 0.9, 1.0) * 1.7, clamp(vGlow, 0.0, 1.0));
  gl_FragColor = vec4(col, a * (vAlpha * uOpacity + vGlow * 0.7));
}
`;
