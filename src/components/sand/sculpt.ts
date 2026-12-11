import * as THREE from "three";

const g = (v: number, s: number) => Math.exp(-(v * v) / s); // gaussian helper

/**
 * Sculpt a stylised, androgynous "oracle" head from a sphere: elongated
 * cranium, tapered jaw, brow ridge, eye sockets, nose, cheekbones and lips.
 */
export function createHead(segments = 128) {
  const geo = new THREE.SphereGeometry(1, segments, segments);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let { x, y, z } = v;
    const front = Math.max(z, 0) ** 2; // 1 at the face, 0 at the sides/back
    const ax = Math.abs(x);

    // Cranium swept up and back
    if (y > 0 && z < 0.2) {
      const k = y * (0.2 - z);
      z -= 0.22 * k;
      y += 0.1 * k;
    }
    // Jaw and chin taper
    if (y < 0) {
      const d = -y;
      x *= 1 - 0.38 * d ** 1.4;
      z *= 1 - 0.12 * d;
      z += 0.1 * d ** 2 * front; // chin pushes forward
      y -= 0.08 * d ** 3 * front; // pointed chin
    }

    // Face features (only on the front)
    z += 0.17 * g(x, 0.004) * g(y + 0.12, 0.035) * front; // nose
    z -= 0.1 * g(ax - 0.3, 0.012) * g(y - 0.1, 0.007) * front; // eye sockets
    z += 0.055 * g(y - 0.24, 0.004) * g(x, 0.25) * front; // brow ridge
    x += Math.sign(x) * 0.06 * g(y + 0.04, 0.012) * g(z - 0.55, 0.06); // cheekbones
    z += 0.035 * g(x, 0.02) * g(y + 0.47, 0.0025) * front; // upper lip
    z += 0.03 * g(x, 0.015) * g(y + 0.56, 0.002) * front; // lower lip
    z -= 0.02 * g(x, 0.03) * g(y + 0.515, 0.0006) * front; // mouth line

    pos.setXYZ(i, x * 0.78, y * 1.06, z * 0.92);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Neck: an open tapered tube. */
export function createNeck() {
  return new THREE.CylinderGeometry(0.29, 0.42, 0.95, 64, 1, true);
}

/** Shoulders and chest: a lathe profile, flattened front-to-back. */
export function createBust() {
  const pts = [
    [0.36, -1.45],
    [0.5, -1.62],
    [0.95, -1.74],
    [1.38, -1.9],
    [1.56, -2.2],
    [1.5, -2.6],
    [1.3, -3.0],
    [1.15, -3.25],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 96);
  geo.scale(1, 1, 0.5);
  geo.computeVertexNormals();
  return geo;
}

/** A thin flat ring arc (used for halo segments and emitter rings). */
export function arc(inner: number, outer: number, start = 0, length = Math.PI * 2, segments = 96) {
  return new THREE.RingGeometry(inner, outer, segments, 1, start, length);
}

/** A thin polygon outline: 3 = triangle, 6 = hexagon (sacred geometry). */
export function polygon(radius: number, sides: number, width = 0.02) {
  return new THREE.RingGeometry(radius - width, radius, sides, 1);
}

/** Tick marks around a circle, like a dial. */
export function ticks(radius: number, count: number, length = 0.08, width = 0.012) {
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const long = i % 6 === 0;
    const l = long ? length * 1.8 : length;
    const p = new THREE.PlaneGeometry(width, l);
    p.translate(0, radius + l / 2, 0);
    p.rotateZ(a);
    geos.push(p);
  }
  return mergeGeometries(geos);
}

function mergeGeometries(geos: THREE.BufferGeometry[]) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;
  for (const geo of geos) {
    const p = geo.attributes.position.array;
    const uv = geo.attributes.uv.array;
    positions.push(...p);
    uvs.push(...uv);
    const idx = geo.index!.array;
    for (let i = 0; i < idx.length; i++) indices.push(idx[i] + offset);
    offset += geo.attributes.position.count;
    geo.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  out.setIndex(indices);
  return out;
}

/** Deterministic random numbers (stable between renders). */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seed positions for the rising motes inside the beam. */
export function createMotes(count: number) {
  const r = rng(7);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.9;
    pos[i * 3] = Math.cos(a) * d;
    pos[i * 3 + 1] = 0;
    pos[i * 3 + 2] = Math.sin(a) * d;
    seed[i] = r();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -1, 0), 6);
  return geo;
}
