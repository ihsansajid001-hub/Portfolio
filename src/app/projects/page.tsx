import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import Nav from "@/components/Nav";
import ProjectArticle from "@/components/ProjectArticle";
import Reveals from "@/components/Reveals";
import Lines from "@/components/Lines";

export const metadata: Metadata = {
  title: "Projects",
  description: `Everything ${site.firstName} has built: full-stack products, applied AI, DevOps and the fundamentals underneath.`,
};

export default function ProjectsPage() {
  return (
    <>
      <div className="atmo" aria-hidden />
      <div className="grain" aria-hidden />
      <Nav />
      <main className="relative z-10 px-5 pb-32 pt-40 md:px-8 md:pt-48">
        <div className="mx-auto max-w-[1440px]">
          <p data-reveal className="eyebrow mb-5 flex items-center gap-2">
            <Link href="/" className="transition-colors hover:text-fg">
              ← Home
            </Link>
            <span>·</span>
            <span className="text-accent">{String(site.projects.length).padStart(2, "0")}</span> projects
          </p>
          <Lines as="h1" lines={["Everything I've built.", "*Ask any of them.*"]} className="display text-[clamp(2.8rem,6vw,6rem)]" />
          <p data-reveal="0.3" className="mt-8 max-w-xl text-[18px] leading-[1.55] text-fg/70">
            Full-stack products, applied AI, a delivery pipeline and the fundamentals underneath. Each one comes with the
            full story: the problem, what I built, the key decision and the result.
          </p>

          <div className="mt-24 space-y-24 md:mt-32 md:space-y-32">
            {site.projects.map((p, i) => (
              <ProjectArticle key={p.title} project={p} index={i} detailed />
            ))}
          </div>

          <div data-reveal className="mt-32 flex flex-col items-center gap-6 border-t border-line pt-20 text-center">
            <p className="heading text-[clamp(1.8rem,3.4vw,3rem)]">Something you&apos;d like built?</p>
            <div className="flex flex-wrap justify-center gap-6">
              <Link href="/#contact" className="btn btn-primary">
                Get in touch <span className="arr">→</span>
              </Link>
              <a href={site.socials[0].href} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                More on GitHub <span className="arr">↗</span>
              </a>
            </div>
          </div>
        </div>
      </main>
      <Reveals />
    </>
  );
}
