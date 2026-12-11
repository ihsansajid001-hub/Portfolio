"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Page-wide scroll reveals:
 *  - `.mask > span` lines rise out of a clip (headlines)
 *  - `[data-reveal]` blocks fade up
 *  - `[data-count]` numbers count up from 0
 */
export default function Reveals() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // During the intro the page is hidden: start the reveals when it ends,
    // so the hero headline rises as the page fades in.
    let ctx: gsap.Context | undefined;
    const run = () => {
      ctx = build();
      ScrollTrigger.refresh();
    };
    if (document.documentElement.classList.contains("intro")) {
      window.addEventListener("intro:done", run, { once: true });
    } else run();
    return () => {
      window.removeEventListener("intro:done", run);
      ctx?.revert();
    };
  }, []);

  return null;
}

function build() {
  return gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
      gsap.to(el.querySelectorAll(".mask > span"), {
        y: 0,
        yPercent: 0,
        duration: 1.2,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: Number(el.dataset.reveal) || 0,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const obj = { v: 0 };
      el.textContent = "0";
      gsap.to(obj, {
        v: end,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () =>
          (el.textContent = Math.round(obj.v).toLocaleString("en-US")),
      });
    });
  });
}
