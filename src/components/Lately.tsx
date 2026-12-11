import { site } from "@/content/site";
import SectionHead from "@/components/SectionHead";

export default function Lately() {
  return (
    <section id="lately" data-shape="3" className="relative px-5 py-32 md:px-8 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead index="04" label="Lately" headline="What I've been *up to.*" />
        <ol className="border-t border-line">
          {site.timeline.map((t, i) => (
            <li
              key={t.title}
              data-reveal={i * 0.08}
              className="group grid gap-3 border-b border-line bg-ink/40 py-8 backdrop-blur-[2px] md:grid-cols-12 md:gap-6"
            >
              <p className="eyebrow md:col-span-2 md:pt-2">{t.date}</p>
              <p className="md:col-span-2 md:pt-1.5">
                <span className="inline-block border border-line px-2.5 py-1 font-mono text-[11px] text-fg/70">{t.tag}</span>
              </p>
              <div className="md:col-span-8">
                <h3 className="heading text-[clamp(1.5rem,2.4vw,2.1rem)] transition-colors group-hover:text-white">{t.title}</h3>
                <p className="mt-2 max-w-2xl text-[16px] leading-[1.55] text-fg/60">{t.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
