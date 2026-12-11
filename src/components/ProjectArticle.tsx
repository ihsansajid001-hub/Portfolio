import type { Project } from "@/content/site";
import ProjectConsole from "@/components/ProjectConsole";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** One project: title and links on the left, its live console on the right. */
export default function ProjectArticle({ project: p, index }: { project: Project; index: number }) {
  return (
    <article id={slugify(p.title)} className="grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:gap-12">
      <div data-reveal className="flex flex-col lg:col-span-4">
        <p className="eyebrow mb-4">
          <span className="text-fg">{String(index + 1).padStart(2, "0")}</span> · {p.kind} · {p.year}
        </p>
        <h3 className="heading text-[clamp(2rem,3.4vw,3rem)]">{p.title}</h3>
        <p className="mt-4 max-w-sm text-[17px] leading-[1.5] text-fg/65">{p.summary}</p>
        <div className="mt-8 flex flex-wrap gap-6">
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-text">
              Live site <span className="arr">↗</span>
            </a>
          )}
          <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn btn-text">
            Source code <span className="arr">↗</span>
          </a>
        </div>
      </div>
      <div data-reveal="0.15" className="lg:col-span-8">
        <ProjectConsole project={p} slug={slugify(p.title)} />
      </div>
    </article>
  );
}
