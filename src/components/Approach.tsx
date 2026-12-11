import { site } from "@/content/site";
import SectionHead from "@/components/SectionHead";

export default function Approach() {
  return (
    <section id="approach" data-shape="3" className="relative px-5 py-32 md:px-8 md:py-44">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead index="03" label="Approach" headline="How I work. *Small, sharp, shipped.*" />
        <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {site.principles.map((p, i) => (
            <div
              key={p.title}
              data-reveal={i * 0.08}
              className="border-b border-line bg-ink/40 py-10 pr-8 backdrop-blur-[2px] sm:[&:nth-child(even)]:pl-8 lg:border-b-0 lg:pl-8 lg:first:pl-0 lg:[&:not(:first-child)]:border-l"
            >
              <p className="font-mono text-[13px] text-accent">[{i + 1}]</p>
              <h3 className="heading mt-10 text-[26px]">{p.title}</h3>
              <p className="mt-3 text-[16px] leading-[1.55] text-fg/60">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
