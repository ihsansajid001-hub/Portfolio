import type { Project } from "@/content/site";
import ProjectConsole from "@/components/ProjectConsole";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** One project: title and links on the left, its live console on the right. */
const STORY = [
  ["problem", "The problem"],
  ["built", "What I built"],
  ["decision", "Key decision"],
  ["result", "Result"],
] as const;

/**
 * One project: title and links on the left, its live console on the right.
 * With `detailed`, the full case study follows underneath.
 */
export default function ProjectArticle({
  project: p,
  index,
  detailed = false,
}: {
  project: Project;
  index: number;
  detailed?: boolean;
}) {
  return (
    <div id={slugify(p.title)} className="scroll-mt-28">
      <Summary project={p} index={index} />
      {detailed && (
        <dl className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-8 md:grid-cols-2 xl:grid-cols-4">
          {STORY.map(([key, label], i) => (
            <div key={key} data-reveal={0.05 * i}>
              <dt className="eyebrow mb-3 flex items-center gap-2">
                <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> {label}
              </dt>
              <dd className={`text-[16px] leading-[1.6] ${key === "result" ? "text-fg" : "text-fg/70"}`}>
                {p.caseStudy[key]}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Summary({ project: p, index }: { project: Project; index: number }) {
  return (
    <article className="grid gap-8 lg:grid-cols-12 lg:gap-12">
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
