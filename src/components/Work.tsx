import Link from "next/link";
import { site } from "@/content/site";
import SectionHead from "@/components/SectionHead";
import ProjectArticle from "@/components/ProjectArticle";

export default function Work() {
  const featured = site.projects.filter((p) => p.featured);
  return (
    <section id="work" data-shape="2" className="relative px-5 py-32 md:px-8 md:py-44">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead index="02" label="Selected work" headline="Ask any project. *It explains itself.*">
          <Link href="/projects" className="btn btn-text">
            All {site.projects.length} projects <span className="arr">→</span>
          </Link>
        </SectionHead>

        <div className="space-y-24 md:space-y-32">
          {featured.map((p, i) => (
            <ProjectArticle key={p.title} project={p} index={i} />
          ))}
        </div>

        <div data-reveal className="mt-24 flex justify-center md:mt-32">
          <Link href="/projects" className="btn btn-outline">
            See all projects <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
