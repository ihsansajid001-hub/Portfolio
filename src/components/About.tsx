import { site } from "@/content/site";
import SectionHead from "@/components/SectionHead";

export default function About() {
  const a = site.about;
  return (
    <section id="about" data-shape="1" className="relative px-5 py-32 md:px-8 md:py-44">
      <div className="mx-auto max-w-[1440px]">
        <SectionHead index="01" label="About" headline={a.headline} />
        <div className="grid gap-12 lg:grid-cols-12">
          <p data-reveal className="max-w-xl text-[19px] leading-[1.55] text-fg/75 lg:col-span-6">
            {a.body}
          </p>
          <div data-reveal="0.15" className="eyebrow space-y-2 lg:col-span-3 lg:col-start-8">
            {a.facts.map((f) => (
              <p key={f.label}>
                <span className="text-fg">{f.label}</span> · {f.value}
              </p>
            ))}
          </div>
        </div>

        <dl className="mt-24 grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {a.stats.map((s, i) => (
            <div
              key={s.label}
              data-reveal={i * 0.08}
              className={`flex flex-col border-b border-line py-8 pr-6 lg:border-b-0 ${i % 2 === 1 ? "pl-6" : ""} ${
                i > 0 ? "lg:border-l lg:pl-8" : ""
              }`}
            >
              {/* the label comes first for screen readers, and shows under the number */}
              <dt className="eyebrow order-last mt-3">{s.label}</dt>
              <dd className="heading text-[clamp(2.6rem,5vw,4.4rem)] tabular-nums">
                <span data-count={s.value}>{s.value.toLocaleString("en-US")}</span>
                <span className="text-dim">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
