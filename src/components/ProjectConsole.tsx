"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Project } from "@/content/site";

/**
 * A live console: types the question, reads each "source" (the project's
 * stack) with its number ticking up, streams the answer word by word,
 * then lands the outcome. Plays when scrolled into view; can be replayed.
 */
export default function ProjectConsole({ project: p, slug }: { project: Project; slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const prompt = q<HTMLElement>("[data-prompt]")[0];
    const answer = q<HTMLElement>("[data-answer]")[0];
    const words = p.answer.split(" ");

    const build = () => {
      const t = gsap.timeline({ paused: true });
      const typed = { n: 0 };
      const streamed = { n: 0 };
      t.set(q("[data-src], [data-outcome]"), { opacity: 0, y: 8 })
        .set(q("[data-check]"), { opacity: 0 })
        .call(() => {
          prompt.textContent = "";
          answer.textContent = "";
        })
        .to(typed, {
          n: p.prompt.length,
          duration: p.prompt.length * 0.035,
          ease: "none",
          onUpdate: () => (prompt.textContent = p.prompt.slice(0, Math.round(typed.n))),
        });

      q<HTMLElement>("[data-src]").forEach((row, i) => {
        const num = row.querySelector<HTMLElement>("[data-num]");
        const end = Number(num?.dataset.num ?? 0);
        const v = { n: 0 };
        t.to(row, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, i === 0 ? "+=0.25" : "-=0.3")
          .to(v, {
            n: end,
            duration: 0.7,
            ease: "power2.out",
            onUpdate: () => num && (num.textContent = Math.round(v.n).toLocaleString("en-US")),
          }, "<")
          .to(row.querySelector("[data-check]"), { opacity: 1, duration: 0.2 }, ">-0.1");
      });

      t.to(streamed, {
        n: words.length,
        duration: words.length * 0.045,
        ease: "none",
        onUpdate: () => (answer.textContent = words.slice(0, Math.round(streamed.n)).join(" ")),
      }, "+=0.2").to(q("[data-outcome]"), { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "+=0.15");
      return t;
    };

    if (prefersReducedMotion()) {
      prompt.textContent = p.prompt;
      answer.textContent = p.answer;
      return;
    }

    tl.current = build();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          tl.current?.play();
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tl.current?.kill();
    };
  }, [p]);

  const replay = () => tl.current?.restart();

  return (
    <div ref={root} className="border border-line bg-ink-2/45 backdrop-blur-[1.5px]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[12px] text-dim">
        <span>~/projects/{slug}</span>
        <button type="button" onClick={replay} className="transition-colors hover:text-fg">
          ↻ replay
        </button>
      </div>

      <div className="space-y-6 p-5 font-mono text-[13px] md:p-7">
        <p className="min-h-[1.5em] text-fg">
          <span className="text-accent">›</span> <span data-prompt>{p.prompt}</span>
        </p>

        <ul className="space-y-2.5">
          {p.sources.map((s, i) => {
            const m = s.detail.match(/^(\d+)(.*)$/);
            return (
              <li key={s.name} data-src className="flex items-center gap-3 text-dim">
                <span className="w-4 text-fg/40">{i + 1}</span>
                <span className="text-fg">{s.name}</span>
                <span>
                  ·{" "}
                  {m ? (
                    <>
                      <span data-num={m[1]}>{Number(m[1]).toLocaleString("en-US")}</span>
                      {m[2]}
                    </>
                  ) : (
                    s.detail
                  )}
                </span>
                <span data-check className="ml-auto text-ok">✓ read</span>
              </li>
            );
          })}
        </ul>

        <p data-answer className="min-h-[6.5em] font-sans text-[16px] leading-[1.6] text-fg/85 md:text-[17px]">
          {p.answer}
        </p>

        <div data-outcome className="flex items-end gap-4 border-t border-line pt-5">
          <span className="heading font-sans text-5xl text-fg">{p.outcome.value}</span>
          <span className="pb-1.5 text-dim">{p.outcome.label}</span>
        </div>
      </div>
    </div>
  );
}
