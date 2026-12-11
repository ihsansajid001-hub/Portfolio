"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { site } from "@/content/site";
import Logo from "@/components/Logo";

const LINKS = [
  // "/#…" so the links also work from the Projects page
  { href: "/#work", label: "Work" },
  { href: "/projects", label: "Projects" },
  { href: "/#about", label: "About" },
  { href: "/#approach", label: "Approach" },
  { href: "/#lately", label: "Lately" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        scrolled || open ? "border-line bg-ink/80 backdrop-blur-md" : "border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-[72px] md:px-8">
        <Link href="/#top" className="flex items-center gap-2.5 text-[17px] tracking-[-0.03em]" onClick={() => setOpen(false)}>
          <Logo className="h-[18px] w-[18px] text-accent" />
          {site.handle}
        </Link>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 gap-8 text-[14px] text-fg/70 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="transition-colors hover:text-fg">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5">
          <Link href="/#contact" className="btn btn-light hidden h-10 sm:inline-flex">
            Contact
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center border border-line lg:hidden"
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 h-px w-4 bg-fg transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-px w-4 bg-fg transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 h-px w-4 bg-fg transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile sheet */}
      <div className={`overflow-hidden transition-[max-height] duration-500 lg:hidden ${open ? "max-h-96" : "max-h-0"}`}>
        <ul className="space-y-1 px-5 pb-6 pt-2">
          {[...LINKS, { href: "/#contact", label: "Contact" }].map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)} className="heading block py-2 text-3xl">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
