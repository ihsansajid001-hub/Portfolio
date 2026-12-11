"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import Lines, { splitHeadline } from "@/components/Lines";
import { prefersReducedMotion } from "@/lib/gsap";

/** Types the hero commands one after another, forever. */
function CommandBar() {
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = out.current;
    if (!el) return;
    const cmds = site.hero.commands;
    if (prefersReducedMotion()) {
      el.textContent = cmds[0];
      return;
    }
    let ci = 0, i = 0, deleting = false;
    let id: ReturnType<typeof setTimeout>;
    const step = () => {
      const c = cmds[ci];
      i += deleting ? -1 : 1;
      el.textContent = c.slice(0, i);
      let wait = deleting ? 28 : 55 + Math.random() * 60;
      if (!deleting && i === c.length) { deleting = true; wait = 1700; }
      if (deleting && i === 0) { deleting = false; ci = (ci + 1) % cmds.length; wait = 350; }
      id = setTimeout(step, wait);
    };
    id = setTimeout(step, 1600);
    return () => clearTimeout(id);
  }, []);

  return (
    <a
      href="#work"
      className="group flex h-12 w-full max-w-md items-center gap-3 border border-line bg-ink-2/70 px-4 font-mono text-[13px] backdrop-blur-sm transition-colors hover:border-fg/30"
    >
      <span className="text-dim">~/{site.handle}</span>
      <span className="text-accent">›</span>
      <span ref={out} className="text-fg" />
      <span className="caret" />
      <span className="ml-auto flex h-7 w-7 items-center justify-center border border-line text-dim transition group-hover:border-fg/40 group-hover:text-fg">
        ↵
      </span>
    </a>
  );
}

export default function Hero() {
  const h = site.hero;
  return (
    <section id="top" data-shape="0" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-10 pt-28 md:px-8 md:pb-12">
      <div className="mx-auto w-full max-w-[1440px]">
        <p data-reveal="0.4" className="eyebrow mb-6 flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 bg-accent" />
          <span className="text-fg">{h.eyebrow}</span>
          <span className="hidden sm:inline">{h.eyebrowNote}</span>
        </p>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <Lines
            as="h1"
            lines={splitHeadline(h.headline)}
            className="display text-[clamp(3rem,6.3vw,6.6rem)] lg:col-span-8"
          />
          <div className="flex flex-col gap-6 lg:col-span-4">
            <p data-reveal="0.7" className="max-w-md text-[17px] leading-[1.5] text-fg/75">
              {h.lede}
            </p>
            <div data-reveal="0.85" className="flex flex-wrap items-center gap-6">
              <a href="#work" className="btn btn-primary">
                View my work <span className="arr">→</span>
              </a>
              <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-text">
                Résumé <span className="arr">↗</span>
              </a>
            </div>
            <div data-reveal="1">
              <CommandBar />
            </div>
          </div>
        </div>

        <div data-reveal="1.2" className="mt-14 flex items-center gap-5">
          <span className="eyebrow shrink-0">Scroll to stir the sand</span>
          <span className="cue w-full" />
        </div>
      </div>
    </section>
  );
}
