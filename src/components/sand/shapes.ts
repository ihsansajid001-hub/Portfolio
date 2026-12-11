import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { createHead, createBust, rng } from "./sculpt";

/** Every shape is N points (xyz), roughly centred, about 4.5 units tall. */
export type Shape = Float32Array;

const TAU = Math.PI * 2;

function gauss(r: () => number) {
  // Box–Muller
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
}

function sampler(geo: THREE.BufferGeometry) {
  return new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
}

/**
 * Fallback Zeus, made only from code: sculpted head, curly hair locks,
 * a long full beard, a laurel wreath and a classical bust.
 * Replaced by a real model when /models/zeus.glb exists.
 */
export function zeusFallback(n: number): Shape {
  const r = rng(11);
  const out = new Float32Array(n * 3);
  const head = sampler(createHead(120));
  const bust = sampler(createBust());
  const p = new THREE.Vector3();
  const nm = new THREE.Vector3();
  let k = 0;
  const put = (x: number, y: number, z: number) => {
    if (k >= n) return;
    out[k * 3] = x;
    out[k * 3 + 1] = y + 1.15; // centre the whole bust vertically
    out[k * 3 + 2] = z;
    k++;
  };

  const counts = { face: 0.26, hair: 0.2, beard: 0.28, wreath: 0.07, bust: 0.19 };

  // Face and skull surface
  for (let i = 0; i < n * counts.face; i++) {
    head.sample(p, nm);
    put(p.x, p.y, p.z);
  }

  // Hair: clumps of curls over the crown, back and sides
  const clumps: THREE.Vector3[] = [];
  while (clumps.length < 140) {
    head.sample(p, nm);
    if (p.y > 0.25 || (p.z < -0.15 && p.y > -0.45) || (Math.abs(p.x) > 0.6 && p.y > -0.2)) {
      clumps.push(p.clone().addScaledVector(nm, 0.12 + r() * 0.08));
    }
  }
  for (let i = 0; i < n * counts.hair; i++) {
    const c = clumps[(r() * clumps.length) | 0];
    const a = r() * TAU;
    const rad = 0.11 * Math.sqrt(r());
    // spiral-ish curl inside each clump
    put(c.x + Math.cos(a) * rad, c.y + Math.sin(a * 2) * rad * 0.8, c.z + Math.sin(a) * rad);
  }

  // Beard: grows outward from the jaw and hangs down in wavy locks
  for (let i = 0; i < n * counts.beard; i++) {
    let tries = 0;
    do {
      head.sample(p, nm);
      tries++;
    } while (!(p.y < -0.12 && p.z > -0.25 && !(p.y > -0.45 && Math.abs(p.x) < 0.12 && p.z > 0.7)) && tries < 50);
    const out1 = 0.06 + r() * 0.26;
    const x = p.x + nm.x * out1;
    let y = p.y + nm.y * out1;
    const z = p.z + nm.z * out1 + 0.08;
    const front = Math.max(0, z);
    const hang = r() ** 0.6 * 1.05 * (0.45 + front);
    y -= hang;
    // Locks: the beard falls in a few wavy strands, tapering to a point
    const strand = Math.round(x * 7) / 7;
    const wave = Math.sin(y * 13 + strand * 11) * 0.05;
    put(x * (1 - hang * 0.45) + wave, y, z + hang * 0.18);
  }

  // Laurel wreath: leaves along a band around the head
  for (let i = 0; i < n * counts.wreath; i++) {
    const t = r();
    const side = r() < 0.5 ? -1 : 1;
    const leaf = ((t * 34) | 0) + (side > 0 ? 0.5 : 0);
    const la = (leaf / 34) * Math.PI * 1.76 + Math.PI * 0.12;
    const lx = Math.sin(la) * 0.66;
    const lz = -Math.cos(la) * 0.8 + 0.05;
    const along = gauss(r) * 0.05;
    const across = gauss(r) * 0.02;
    put(lx + across * Math.cos(la), 0.5 + along + side * 0.05, lz + across * Math.sin(la) + Math.abs(along) * 0.3);
  }

  // Bust: shoulders and chest
  while (k < n) {
    bust.sample(p, nm);
    put(p.x, p.y, p.z);
  }
  return out;
}

/** Storm cloud: a turbulent, flattened shell of sand. */
export function storm(n: number): Shape {
  const r = rng(23);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    const a = r() * TAU;
    const s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(a), dy = u, dz = s * Math.sin(a);
    const wob = Math.sin(dx * 4.1 + dy * 2.3) * 0.25 + Math.sin(dz * 5.7 - dx * 3.1) * 0.18 + Math.sin(dy * 7.3 + dz * 2.2) * 0.12;
    const rad = 1.55 * (0.82 + wob) + gauss(r) * 0.12;
    out[i * 3] = dx * rad * 1.15;
    out[i * 3 + 1] = dy * rad * 0.72;
    out[i * 3 + 2] = dz * rad;
  }
  return out;
}

/** Zeus's thunderbolt: a charged zig-zag core, an electric haze spreading off it, and sparks. */
export function bolt(n: number): Shape {
  const r = rng(37);
  const poly = [
    [-0.15, 2.3], [0.85, 2.3], [0.2, 0.45], [0.95, 0.45],
    [-0.55, -2.3], [-0.05, -0.25], [-0.75, -0.25],
  ];
  const inside = (x: number, y: number) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const edges = poly.map((a, i) => [a, poly[(i + 1) % poly.length]] as const);
  const lengths = edges.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const total = lengths.reduce((s, l) => s + l, 0);
  const out = new Float32Array(n * 3);
  const fill = () => {
    let x = 0, y = 0;
    do {
      x = -0.8 + r() * 1.8;
      y = -2.3 + r() * 4.6;
    } while (!inside(x, y));
    return [x, y];
  };
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, z = gauss(r) * 0.1;
    const pick = r();
    if (pick < 0.08) {
      // a soft, broken edge (no hard frame)
      let d = r() * total, e = 0;
      while (d > lengths[e]) d -= lengths[e++];
      const [a, b] = edges[e];
      const t = d / lengths[e];
      x = a[0] + (b[0] - a[0]) * t + gauss(r) * 0.05;
      y = a[1] + (b[1] - a[1]) * t + gauss(r) * 0.05;
    } else if (pick < 0.62) {
      // the charged core
      [x, y] = fill();
    } else if (pick < 0.94) {
      // electric haze spreading out from the bolt, thinning with distance
      [x, y] = fill();
      const a = r() * TAU, d = Math.abs(gauss(r)) * 0.42;
      x += Math.cos(a) * d;
      y += Math.sin(a) * d * 0.8;
      z = gauss(r) * (0.12 + d * 0.9);
    } else {
      // sparks thrown off along its length
      [x, y] = fill();
      const a = r() * TAU, rad = 0.35 + r() ** 2 * 1.4;
      x += Math.cos(a) * rad * 0.7;
      y += Math.sin(a) * rad * 0.35;
      z = gauss(r) * 0.5;
    }
    out[i * 3] = x - 0.1;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Orbits: three tilted rings around a small core, like an atom. */
export function orbits(n: number): Shape {
  const r = rng(51);
  const out = new Float32Array(n * 3);
  const tilts = [new THREE.Euler(1.2, 0, 0), new THREE.Euler(1.2, 0, 2.1), new THREE.Euler(1.2, 0, -2.1)];
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    if (r() < 0.16) {
      const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), rad = 0.38 * Math.cbrt(r());
      v.set(s * Math.cos(a) * rad, u * rad, s * Math.sin(a) * rad);
    } else {
      const a = r() * TAU, rad = 1.75 + gauss(r) * 0.035;
      v.set(Math.cos(a) * rad, gauss(r) * 0.03, Math.sin(a) * rad).applyEuler(tilts[(r() * 3) | 0]);
    }
    out.set([v.x, v.y, v.z], i * 3);
  }
  return out;
}

/**
 * Sheet: a curved, saddle-shaped surface of sand, like a sail or a sheet of
 * silk caught in the air. Grains are spread evenly over it, with extra along
 * the rim so the outline reads crisply. It ripples and turns in the shader.
 */
export function sheet(n: number): Shape {
  const r = rng(29);
  const out = new Float32Array(n * 3);
  // A flat rectangle of evenly spread grains, like a piece of cloth. All the
  // shape comes from the shader, which folds and waves it continuously.
  // No outline is drawn: it glows where the cloth turns edge-on to the
  // viewer, because grains pile up in depth there. That's the illusion.
  for (let i = 0; i < n; i++) {
    out.set([(r() * 2 - 1) * 2.9, gauss(r) * 0.006, (r() * 2 - 1) * 1.5], i * 3);
  }
  return out;
}

/**
 * Nebula: a sweeping crescent of thin, tangled glowing filaments (like the
 * Veil Nebula), soft haze trailing inside the arc, and a scatter of stars.
 * Colour and flowing motion are added in the shader.
 */
export function nebula(n: number): Shape {
  const r = rng(53);
  const out = new Float32Array(n * 3);
  const cx = 0.7, cy = -0.1, R = 2.3;
  const a0 = 1.05, a1 = 4.55; // from top-right, round the left, to the bottom
  // ~90 filaments, each a wavy strand following the arc
  const strands = Array.from({ length: 60 }, () => ({
    dr: gauss(r) * 0.32,
    f1: 3 + r() * 7, p1: r() * TAU, m1: 0.1 + r() * 0.3,
    f2: 9 + r() * 14, p2: r() * TAU, m2: 0.02 + r() * 0.06,
    t0: r() * 0.3, t1: 0.7 + r() * 0.3, // each covers part of the arc
    z: gauss(r) * 0.35,
  }));
  const onArc = (t: number, rad: number, z: number, i: number) => {
    const a = a0 + (a1 - a0) * t;
    // the crescent is thicker and frayed at the top, thinner at the bottom
    out.set([cx + Math.cos(a) * rad * 1.05, cy + Math.sin(a) * rad * 1.15, z], i * 3);
  };
  for (let i = 0; i < n; i++) {
    const pick = r();
    if (pick < 0.74) {
      // a grain on a filament
      const s = strands[(r() * strands.length) | 0];
      const t = s.t0 + (s.t1 - s.t0) * r();
      const rad =
        R + s.dr + s.m1 * Math.sin(t * s.f1 + s.p1) + s.m2 * Math.sin(t * s.f2 + s.p2) + gauss(r) * 0.009;
      onArc(t, rad, s.z + 0.25 * Math.sin(t * 5 + s.p1) + gauss(r) * 0.02, i);
    } else if (pick < 0.95) {
      // haze: wisps trailing inward from the arc, thinning out
      const t = r();
      const rad = R - Math.abs(gauss(r)) * 0.75 + gauss(r) * 0.08;
      onArc(t, rad, gauss(r) * 0.4, i);
    } else {
      // stars scattered around
      out.set([(r() * 2 - 1) * 5.2, (r() * 2 - 1) * 3.1, -1.5 + r() * 2], i * 3);
    }
  }
  return out;
}

/** How the galaxy is tilted toward the viewer (applied in the shader, after it spins). */
export const GALAXY_TILT = new THREE.Euler(1.05, 0, 0.25);

/** Galaxy: a three-armed spiral, flat in its own plane (it spins and tilts in the shader). */
export function galaxy(n: number): Shape {
  const r = rng(67);
  const out = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const rad = 2.5 * r() ** 0.75;
    const arm = (r() * 3) | 0;
    // arms trail behind the anti-clockwise spin
    const ang = (arm / 3) * TAU - rad * 2.1 + gauss(r) * (0.12 + rad * 0.08);
    v.set(Math.cos(ang) * rad, gauss(r) * 0.1 * (1 - rad / 2.6), Math.sin(ang) * rad);
    out.set([v.x, v.y, v.z], i * 3);
  }
  return out;
}

/** Fast separable box blur of a W×H single-channel image. */
function boxBlur(src: Float32Array, W: number, H: number, r: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += src[y * W + Math.min(Math.max(x, 0), W - 1)];
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = s / n;
      s += src[y * W + Math.min(x + r + 1, W - 1)] - src[y * W + Math.max(x - r, 0)];
    }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[Math.min(Math.max(y, 0), H - 1) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = s / n;
      s += tmp[Math.min(y + r + 1, H - 1) * W + x] - tmp[Math.max(y - r, 0) * W + x];
    }
  }
  return out;
}

/**
 * Turn a picture into N sand grains with 3D relief.
 *  1. Cut the subject out: flood-fill the background in from the edges,
 *     stopping where the image gets detailed or changes colour.
 *  2. Keep the largest shape (drops extra figures and specks).
 *  3. Scatter grains, denser on edges and fine detail (beard, muscles).
 *  4. Give it volume: thicker toward the middle of the body, with surface
 *     relief from the shading, plus a thinner back side for rotation.
 */
export async function fromImage(url: string, n: number, crop = 1): Promise<{ pos: Shape; shade: Float32Array }> {
  const img = new Image();
  img.src = url;
  await img.decode();
  // phones (fewer grains) read the picture at a lower resolution: ~45% less work
  const k = Math.min(1, (n < 20000 ? 520 : 700) / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.round(img.naturalWidth * k);
  const H = Math.round(img.naturalHeight * k);
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data;
  const N = W * H;

  const lum = new Float32Array(N);
  for (let i = 0; i < N; i++) lum[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];

  // Local detail: brightness range in a 5×5 window
  const det = new Float32Array(N);
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      let mn = 255, mx = 0;
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) {
          const v = lum[(y + j) * W + x + i];
          if (v < mn) mn = v;
          if (v > mx) mx = v;
        }
      det[y * W + x] = mx - mn;
    }

  // Average border colour = the background
  let br = 0, bgc = 0, bb = 0, cnt = 0;
  const addB = (i: number) => { br += px[i * 4]; bgc += px[i * 4 + 1]; bb += px[i * 4 + 2]; cnt++; };
  for (let x = 0; x < W; x++) { addB(x); addB((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { addB(y * W); addB(y * W + W - 1); }
  br /= cnt; bgc /= cnt; bb /= cnt;
  const colorDist = (i: number) => Math.hypot(px[i * 4] - br, px[i * 4 + 1] - bgc, px[i * 4 + 2] - bb);

  // 1. Flood-fill the background from the borders
  const bg = new Uint8Array(N);
  const q = new Int32Array(N);
  let head = 0, tail = 0;
  const push = (i: number) => {
    if (bg[i]) return;
    if (det[i] < 10 || colorDist(i) < 28) {
      bg[i] = 1;
      q[tail++] = i;
    }
  };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (head < tail) {
    const i = q[head++];
    const x = i % W, y = (i / W) | 0;
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (y > 0) push(i - W);
    if (y < H - 1) push(i + W);
  }

  // Background trapped inside the figure (e.g. between arm and body)
  for (let i = 0; i < N; i++) if (!bg[i] && colorDist(i) < 34 && det[i] < 14) bg[i] = 1;

  // 2. Keep the largest connected foreground region
  const label = new Int32Array(N).fill(-1);
  let best = -1, bestSize = 0, lab = 0;
  for (let s = 0; s < N; s++) {
    if (bg[s] || label[s] >= 0) continue;
    head = tail = 0;
    q[tail++] = s;
    label[s] = lab;
    while (head < tail) {
      const i = q[head++];
      const x = i % W, y = (i / W) | 0;
      const nb = [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1];
      for (const j of nb) if (j >= 0 && !bg[j] && label[j] < 0) { label[j] = lab; q[tail++] = j; }
    }
    if (tail > bestSize) { bestSize = tail; best = lab; }
    lab++;
  }
  const fg = new Uint8Array(N);
  let top = H, bottom = 0;
  for (let i = 0; i < N; i++) {
    fg[i] = label[i] === best ? 1 : 0;
    if (fg[i]) { const y = (i / W) | 0; if (y < top) top = y; if (y > bottom) bottom = y; }
  }
  // Optional crop: keep only the top part (e.g. 0.62 = head to waist)
  if (crop < 1) {
    const cut = top + (bottom - top) * crop;
    for (let i = 0; i < N; i++) if (fg[i] && Math.floor(i / W) > cut) fg[i] = 0;
  }

  // Distance to the silhouette edge (chamfer transform) → body thickness
  const dist = new Float32Array(N);
  for (let i = 0; i < N; i++) dist[i] = fg[i] ? 1e6 : 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!dist[i]) continue;
      if (x > 0) dist[i] = Math.min(dist[i], dist[i - 1] + 1);
      if (y > 0) dist[i] = Math.min(dist[i], dist[i - W] + 1);
      if (x > 0 && y > 0) dist[i] = Math.min(dist[i], dist[i - W - 1] + 1.414);
      if (x < W - 1 && y > 0) dist[i] = Math.min(dist[i], dist[i - W + 1] + 1.414);
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (!dist[i]) continue;
      if (x < W - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1);
      if (y < H - 1) dist[i] = Math.min(dist[i], dist[i + W] + 1);
      if (x < W - 1 && y < H - 1) dist[i] = Math.min(dist[i], dist[i + W + 1] + 1.414);
      if (x > 0 && y < H - 1) dist[i] = Math.min(dist[i], dist[i + W - 1] + 1.414);
    }

  // Bounding box of the subject
  let x0 = W, x1 = 0, y0 = H, y1 = 0, maxD = 1, lsum = 0, lcnt = 0;
  for (let i = 0; i < N; i++) {
    if (!fg[i]) continue;
    const x = i % W, y = (i / W) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (dist[i] > maxD) maxD = dist[i];
    lsum += lum[i]; lcnt++;
  }
  const lmean = lsum / Math.max(lcnt, 1);

  // Brightness range inside the subject (for halftone-style density)
  let lmin = 255, lmax = 0;
  for (let i = 0; i < N; i++) if (fg[i]) { if (lum[i] < lmin) lmin = lum[i]; if (lum[i] > lmax) lmax = lum[i]; }
  const lr = Math.max(lmax - lmin, 1);

  // 3. Weighted sampling, like a halftone print: lit areas get many grains,
  //    shadows few, so the face, beard and muscles read in sand. Edges and
  //    fine detail get extra.
  // Local contrast (image minus a blurred copy): carved ridges are positive,
  // crevices negative. This brings out the beard strands, eyes and muscles.
  const blur = boxBlur(lum, W, H, 4);
  const cdf = new Float32Array(N);
  let acc = 0;
  for (let i = 0; i < N; i++) {
    if (fg[i]) {
      const l = (lum[i] - lmin) / lr;
      const edge = dist[i] < 2 ? 1.1 : 0;
      // the head and beard (top quarter) get extra grains so the face reads
      const y = (i / W) | 0;
      const head = y < y0 + (y1 - y0) * 0.26 ? 1.7 : 1;
      const ridge = Math.min(Math.max(1 + (lum[i] - blur[i]) / 14, 0.05), 3.5);
      acc += ((0.05 + 2.2 * l ** 2.2) * ridge + edge) * head;
    }
    cdf[i] = acc;
  }
  const r = rng(91);
  const out = new Float32Array(n * 3);
  const shade = new Float32Array(n); // how lit each grain is in the picture
  const sc = 4.6 / Math.max(y1 - y0, 1);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (let s = 0; s < n; s++) {
    const t = r() * acc;
    let lo = 0, hi = N - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < t) lo = mid + 1;
      else hi = mid;
    }
    const x = lo % W, y = (lo / W) | 0;
    // 4. Volume + relief
    const thick = Math.sqrt(dist[lo] / maxD) * 0.4;
    const relief = ((lum[lo] - lmean) / 255) * 0.15;
    const back = r() < 0.12;
    const z = back ? -thick * 0.8 : thick + relief;
    out[s * 3] = (x + r() - 0.5 - cx) * sc;
    out[s * 3 + 1] = -(y + r() - 0.5 - cy) * sc;
    out[s * 3 + 2] = z + gauss(r) * 0.015;
    shade[s] = ((lum[lo] - lmin) / lr) ** 0.8;
  }
  return { pos: out, shade };
}

/** Where Zeus's neck is (pivot for the head), from his points: the top ~quarter is the head. */
export function headPivot(pos: Float32Array) {
  let maxY = -1e9, minY = 1e9;
  for (let i = 1; i < pos.length; i += 3) { if (pos[i] > maxY) maxY = pos[i]; if (pos[i] < minY) minY = pos[i]; }
  const neck = maxY - (maxY - minY) * 0.26;
  let sx = 0, sz = 0, n = 0;
  for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > neck + 0.15) { sx += pos[i]; sz += pos[i + 2]; n++; }
  return [sx / Math.max(n, 1), neck, sz / Math.max(n, 1)] as const;
}

/** Turn a real 3D model (e.g. a scanned Zeus bust) into N surface points. */
export function fromModel(root: THREE.Object3D, n: number): Shape {
  root.updateMatrixWorld(true);
  const parts: { s: MeshSurfaceSampler; area: number }[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    const s = sampler(g);
    const dist = (s as unknown as { distribution: Float32Array }).distribution;
    parts.push({ s, area: dist[dist.length - 1] });
  });
  const total = parts.reduce((a, b) => a + b.area, 0);
  const out = new Float32Array(n * 3);
  const p = new THREE.Vector3();
  let k = 0;
  parts.forEach((part, idx) => {
    const count = idx === parts.length - 1 ? n - k : Math.round((part.area / total) * n);
    for (let i = 0; i < count && k < n; i++, k++) {
      part.s.sample(p);
      out.set([p.x, p.y, p.z], k * 3);
    }
  });

  // Normalise: centre it and scale to 4.6 units tall
  const box = new THREE.Box3().setFromArray(out);
  const c = box.getCenter(new THREE.Vector3());
  const h = box.max.y - box.min.y || 1;
  const sc = 4.6 / h;
  for (let i = 0; i < n; i++) {
    out[i * 3] = (out[i * 3] - c.x) * sc;
    out[i * 3 + 1] = (out[i * 3 + 1] - c.y) * sc;
    out[i * 3 + 2] = (out[i * 3 + 2] - c.z) * sc;
  }
  return out;
}
