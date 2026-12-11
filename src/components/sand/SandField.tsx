"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { vertex, fragment } from "./glsl";
import { zeusFallback, nebula, bolt, orbits, galaxy, fromModel, fromImage, headPivot, GALAXY_TILT } from "./shapes";
import { site } from "@/content/site";

/**
 * One field of sand for the whole page. It sits behind every section and
 * re-forms into a new shape for each one (see `data-shape` on sections):
 * 0 Zeus · 1 nebula · 2 thunderbolt · 3 orbits · 4 galaxy.
 */

// Single shared uniforms object (one field per page).
const U = {
  uTime: { value: 0 },
  // the grains morph from one shape (uFrom) to another (uTo); uMix is the progress
  uFrom: { value: 0 },
  uTo: { value: 0 },
  uMix: { value: 0 },
  uIntro: { value: 0 },
  uHero: { value: 0 },
  uReveal: { value: 0 },
  uIntroOff: { value: new THREE.Vector3(0, -0.1, 0) },
  uIntroScl: { value: 1.05 },
  uSize: { value: 1.7 },
  uPixel: { value: 1 },
  uOff: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) },
  uScl: { value: [1, 1, 1, 1, 1] },
  uMouse: { value: new THREE.Vector3(99, 99, 0) },
  uMouseOn: { value: 0 },
  // matte silver grains with a steel-blue sheen, to match the page light
  uColA: { value: new THREE.Color("#c9d4e3") },
  uColB: { value: new THREE.Color("#7c9fd2") },
  uOpacity: { value: 1 },
  uLook: { value: new THREE.Vector2() },
  uHead: { value: new THREE.Vector3(0, 1.2, 0) },
  uSurge: { value: -9 },
  uFlash: { value: 0 },
  uTilt: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(GALAXY_TILT)) },
};

function setHead(pos: Float32Array) {
  const [x, y, z] = headPivot(pos);
  U.uHead.value.set(x, y, z);
}

const MODEL_URL: string = site.zeusModel;
const IMAGE_URL: string = site.zeusImage;

function Field({ count, reduce }: { count: number; reduce: boolean }) {
  const points = useRef<THREE.Points>(null);
  const { viewport, size, camera, gl, invalidate } = useThree();
  const mobile = size.width < 900;

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const zeus = zeusFallback(count);
    setHead(zeus);
    g.setAttribute("position", new THREE.BufferAttribute(zeus, 3));
    g.setAttribute("aShade", new THREE.BufferAttribute(new Float32Array(count).fill(0.75), 1));
    g.setAttribute("aS1", new THREE.BufferAttribute(nebula(count), 3));
    g.setAttribute("aS2", new THREE.BufferAttribute(bolt(count), 3));
    g.setAttribute("aS3", new THREE.BufferAttribute(orbits(count), 3));
    g.setAttribute("aS4", new THREE.BufferAttribute(galaxy(count), 3));
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) rnd[i] = ((i * 2654435761) % 1000) / 1000;
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    return g;
  }, [count]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  // Prepare the shader in the background (where the browser supports it), so
  // the page doesn't freeze while it compiles. The grains stay hidden until
  // it's ready, and the intro waits for it.
  const compiled = useMemo(() => {
    const probe = new THREE.Points(geo, mat);
    probe.frustumCulled = false;
    return gl.compileAsync(probe, camera).catch(() => undefined);
  }, [gl, camera, geo, mat]);

  useEffect(() => {
    let live = true;
    compiled.then(() => {
      if (!live || !points.current) return;
      points.current.visible = true;
      invalidate();
    });
    return () => {
      live = false;
    };
  }, [compiled, invalidate]);

  // Swap in the real Zeus model if one has been added to /public/models
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ready = () => compiled.then(() => window.dispatchEvent(new Event("sand:ready")));
      if (!MODEL_URL) {
        if (!IMAGE_URL) return ready();
        const pts = await fromImage(IMAGE_URL, count, site.zeusImageCrop).catch(() => null);
        if (cancelled) return;
        if (pts) {
          const attr = geo.getAttribute("position") as THREE.BufferAttribute;
          attr.copyArray(pts.pos);
          attr.needsUpdate = true;
          const sh = geo.getAttribute("aShade") as THREE.BufferAttribute;
          sh.copyArray(pts.shade);
          sh.needsUpdate = true;
          setHead(pts.pos);
          invalidate();
        }
        return ready();
      }
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { DRACOLoader } = await import("three/examples/jsm/loaders/DRACOLoader.js");
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
      loader.setDRACOLoader(draco);
      loader.load(MODEL_URL, (gltf) => {
        if (cancelled) return;
        const attr = geo.getAttribute("position") as THREE.BufferAttribute;
        const pos = fromModel(gltf.scene, count);
        attr.copyArray(pos);
        setHead(pos);
        attr.needsUpdate = true;
        invalidate();
        ready();
      }, undefined, ready);
    })();
    return () => {
      cancelled = true;
    };
  }, [geo, count, invalidate, compiled]);

  // Where each shape sits on screen, per breakpoint
  useEffect(() => {
    const w = viewport.width;
    const place = mobile
      ? [
          [0, 1.3, 0, 0.62],
          [0, 1.4, 0, 0.5],
          [0, 1.3, 0, 0.6],
          [0, 1.5, 0, 0.7],
          [0, 0.6, 0, 0.9],
        ]
      : [
          [0, 0.45, 0, 1.0],
          [w * 0.12, 0.05, 0, 0.95],
          [-w * 0.3, 0.1, 0, 1.0],
          [w * 0.26, 0.2, 0, 1.0],
          [0, -0.2, 0, 1.25],
        ];
    place.forEach(([x, y, z, s], i) => {
      U.uOff.value[i].set(x, y, z);
      U.uScl.value[i] = s;
    });
    // during the intro Zeus stands in the exact middle of the screen
    U.uIntroOff.value.set(0, mobile ? 0.15 : -0.1, 0);
    U.uIntroScl.value = mobile ? 0.72 : 1.05;
    U.uPixel.value = gl.getPixelRatio();
    U.uOpacity.value = mobile ? 0.7 : 0.9;
    U.uSize.value = mobile ? 2.0 : 1.55;
    invalidate();
  }, [viewport.width, mobile, gl, invalidate]);

  // Reduced motion renders on demand: redraw when the shape changes on scroll
  useEffect(() => {
    if (!reduce) return;
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    return () => window.removeEventListener("scroll", redraw);
  }, [reduce, invalidate]);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    if (reduce) return;
    U.uTime.value += dt;
    // during the intro the page is locked on Zeus
    followScroll(U.uHero.value < 1 ? 0 : scrollShape(), dt);

    // Zeus's gaze: follows the cursor with a heavy, deliberate head turn.
    // On touch screens he slowly surveys the room instead.
    const t = U.uTime.value;
    const lx = mobile ? Math.sin(t * 0.35) * 0.6 : state.pointer.x;
    const ly = mobile ? Math.sin(t * 0.23) * 0.25 : state.pointer.y;
    const g = 1 - Math.exp(-Math.min(dt, 0.05) * 3);
    U.uLook.value.x += (lx - U.uLook.value.x) * g;
    U.uLook.value.y += (ly - U.uLook.value.y) * g;
    if (points.current) {
      points.current.rotation.y = Math.sin(U.uTime.value * 0.15) * 0.12 + state.pointer.x * 0.1;
      points.current.rotation.x = -state.pointer.y * 0.06;
    }
    if (!mobile) {
      ray.setFromCamera(state.pointer, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        U.uMouse.value.lerp(hit, 0.15);
        U.uMouseOn.value += (1 - U.uMouseOn.value) * 0.05;
      }
    }
  });

  return <points ref={points} geometry={geo} material={mat} frustumCulled={false} visible={false} />;
}

const smooth = (t: number) => {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
};

/**
 * Which shape the sand should be, from the scroll position: one continuous
 * path from the top of the page to the bottom.
 *
 * Every shape has an "anchor" (the middle of its section, or of a run of
 * sections sharing it). Between two anchors the morph progresses with every
 * pixel scrolled, holding the finished shape briefly at each end. So the
 * sand is always moving slowly with the scroll, in either direction, and
 * the shape on screen is always the one the scroll position says, never
 * something left behind by a timer.
 */
function scrollShape() {
  const els = document.querySelectorAll<HTMLElement>("[data-shape]");
  if (!els.length) return 0;
  const vh = window.innerHeight;
  const sy = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - vh;

  // Merge neighbouring sections with the same shape into one block
  const blocks: { s: number; top: number; bottom: number }[] = [];
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    const s = Number(el.dataset.shape);
    const last = blocks[blocks.length - 1];
    if (last && last.s === s) last.bottom = r.bottom + sy;
    else blocks.push({ s, top: r.top + sy, bottom: r.bottom + sy });
  });

  // Anchor = the scroll position where that shape is fully formed,
  // kept within what the page can actually scroll to
  const anchors = blocks.map((b) => ({
    s: b.s,
    at: Math.min(Math.max((b.top + b.bottom) / 2 - vh / 2, 0), maxScroll),
  }));

  if (sy <= anchors[0].at) return anchors[0].s;
  for (let k = 0; k < anchors.length - 1; k++) {
    const a = anchors[k], b = anchors[k + 1];
    if (sy <= b.at) {
      const t = (sy - a.at) / Math.max(b.at - a.at, 1);
      // hold the shape for the first and last 12% of the way, morph in between
      return a.s + (b.s - a.s) * smooth((t - 0.12) / 0.76);
    }
  }
  return anchors[anchors.length - 1].s;
}

/**
 * Moves the sand toward the shape for the current scroll position.
 * Between two neighbouring sections the morph follows the scroll exactly.
 * When the target is somewhere else (a fast scroll, a menu jump), the
 * grains go straight to it from wherever they are — never through the
 * shapes in between. The switch only happens when the grains are (almost)
 * fully one shape, so nothing ever jumps.
 */
// The shape under the screen must hold for a moment before the sand sets off,
// so a fast scroll past three sections doesn't send it to each one in turn.
const settle = { k: 0, t: 0 };

function followScroll(target: number, dt: number) {
  const ti = Math.floor(target);
  const tj = Math.min(ti + 1, 4);
  const tf = target - ti;
  const K = Math.round(target); // the shape the screen is mostly showing
  if (K !== settle.k) { settle.k = K; settle.t = 0; } else settle.t += dt;
  let a = U.uFrom.value, b = U.uTo.value, m = U.uMix.value;

  let goal: number;
  if (ti !== tj && a === ti && b === tj) goal = tf; //            scrubbing between neighbours
  else if (ti !== tj && a === tj && b === ti) goal = 1 - tf;
  else if (a === K && b === K) goal = 0; //                     resting on the right shape
  else if (b === K) goal = 1; //                                 heading to the target
  else if (a === K) goal = 0;
  else goal = m < 0.5 ? 0 : 1; //                               settle, then turn toward the target

  // soft, weighty spring with a capped speed (a full morph takes ~1 s at least).
  // It aims slightly past the ends so a morph finishes cleanly instead of
  // crawling over the last few percent.
  const aim = goal >= 1 ? 1.08 : goal <= 0 ? -0.08 : goal;
  const k = 1 - Math.exp(-Math.min(dt, 0.05) * 2.2);
  m += Math.max(Math.min((aim - m) * k, dt * 1.2), -dt * 1.2);
  m = Math.min(Math.max(m, 0), 1);

  // At the ends, re-aim: the shape we're fully on becomes "from"
  if (m >= 0.995) { a = b; m = 0; }
  if (m <= 0.005) {
    m = 0;
    if (a !== K) { if (settle.t > 0.15) b = K; } //               go straight to the target
    else b = K === ti ? tj : ti; //                             ready to scrub toward the neighbour
  }
  U.uFrom.value = a;
  U.uTo.value = b;
  U.uMix.value = m;
}

/** Intro, and the reduced-motion fallback for the scroll morph. */function useScrollShapes(reduce: boolean) {
  useEffect(() => {
    const onScroll = () => {
      const s = Math.round(scrollShape());
      U.uFrom.value = U.uTo.value = s;
      U.uMix.value = 0;
    };
    if (reduce) {
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    // Intro (inspired by a dark, single-glow opening):
    //  1. black page, only Zeus's head glows faintly, breathing like an ember
    //  2. the light flows down his body until he stands fully lit, centered
    //  3. the page fades up around him as he glides to his hero spot
    // Any click, key or wheel speeds it up, so nobody is kept waiting.
    const html = document.documentElement;
    let intro: gsap.core.Timeline | undefined;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      html.classList.remove("intro", "is-loading");
      window.__lenis?.start();
      window.dispatchEvent(new Event("intro:done"));
    };
    const hurry = () => intro?.timeScale(3.5);
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      if (reduce || !html.classList.contains("intro")) {
        U.uIntro.value = 1;
        U.uHero.value = 1;
        finish();
        return;
      }
      window.scrollTo(0, 0);
      // Lightning: the sky flashes (overlay) and Zeus's silhouette is lit
      // for an instant, with the flicker of a real strike.
      const sky = document.querySelector<HTMLElement>(".flash");
      const bolt = { v: 0 };
      const light = (k: number) => () => {
        // only the sky flashes: Zeus stays hidden until his light flows in,
        // so he appears once, not twice
        if (sky) sky.style.opacity = String(bolt.v * k);
      };
      const strikeFx = (peak: number, k: number) =>
        gsap
          .timeline()
          .to(bolt, { v: peak, duration: 0.05, ease: "none", onUpdate: light(k) })
          .to(bolt, { v: peak * 0.12, duration: 0.11, ease: "none", onUpdate: light(k) })
          .to(bolt, { v: peak * 0.85, duration: 0.05, ease: "none", onUpdate: light(k) })
          .to(bolt, { v: peak * 0.3, duration: 0.14, ease: "none", onUpdate: light(k) })
          .to(bolt, { v: peak * 0.6, duration: 0.04, ease: "none", onUpdate: light(k) })
          .to(bolt, { v: 0, duration: 1.5, ease: "power2.out", onUpdate: light(k) });

      intro = gsap
        .timeline()
        .add(strikeFx(0.3, 0.5), 0.9) //          a distant flash in the dark
        .add(strikeFx(1, 0.75), 2.3) //           then the strike: Zeus is glimpsed
        .to(U.uIntro, { value: 0.13, duration: 2.4, ease: "sine.inOut" }, "+=0.2") // his head glows like an ember
        .to(U.uIntro, { value: 1, duration: 3.6, ease: "sine.inOut" }) //           light flows down his body
        .add(() => html.classList.remove("intro"), "+=0.5") //                       the page rises around him
        .to(U.uHero, { value: 1, duration: 3.4, ease: "sine.inOut" }, "<") //        as he glides to his place
        .add(finish, "-=1.6");
      // a returning visitor in the same session gets it at double speed
      if (sessionStorage.getItem("introSeen")) intro.timeScale(2);
      sessionStorage.setItem("introSeen", "1");
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach((e) =>
        window.addEventListener(e, hurry, { once: true, passive: true }),
      );
    };
    window.addEventListener("sand:ready", start);
    const fallback = setTimeout(start, 3000);

    // Lightning: every few seconds a charge rises from his body to his head,
    // then he flashes with a double flicker, like a strike.
    let storm: gsap.core.Timeline | undefined;
    const strike = () => {
        storm = gsap
          .timeline({ delay: 4 + Math.random() * 4, onComplete: strike })
          .fromTo(U.uSurge, { value: -2.8 }, { value: 3, duration: 1.5, ease: "power2.in" })
          .to(U.uFlash, { value: 1, duration: 0.05 }, "-=0.15")
          .to(U.uFlash, { value: 0.15, duration: 0.08 })
          .to(U.uFlash, { value: 0.85, duration: 0.05 })
          .to(U.uFlash, { value: 0, duration: 0.9, ease: "power2.out" })
          .set(U.uSurge, { value: -9 });
    };
    if (!reduce) {
      // first strike only once the page is up
      if (html.classList.contains("intro")) window.addEventListener("intro:done", strike, { once: true });
      else strike();
    }

    return () => {
      storm?.kill();
      intro?.kill();
      window.removeEventListener("intro:done", strike);
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach((e) => window.removeEventListener(e, hurry));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("sand:ready", start);
      clearTimeout(fallback);
    };
  }, [reduce]);
}

export default function SandField() {
  const [cfg] = useState(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Fewer, bigger grains: each one reads as a grain of sand
    const small = window.innerWidth < 768;
    return { reduce, count: small ? 15000 : 30000 };
  });
  useScrollShapes(cfg.reduce);

  return (
    <div className="pointer-events-none fixed inset-0 -z-0" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={cfg.reduce ? "demand" : "always"}
        camera={{ position: [0, 0, 11], fov: 35 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <Field count={cfg.count} reduce={cfg.reduce} />
      </Canvas>
    </div>
  );
}
