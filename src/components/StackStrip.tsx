import { site } from "@/content/site";

/** Quiet strip of the tools you use, like a customer-logo row. */
export default function StackStrip() {
  const items = [...site.stack, ...site.stack];
  return (
    <section aria-label="Tools I use" className="relative border-y border-line bg-ink/60 py-9 backdrop-blur-[2px]">
      <p className="eyebrow mb-6 text-center">Tools I reach for every day</p>
      <div className="marquee">
        <div className="marquee-track">
          {items.map((s, i) => (
            <span key={i} className="px-8 text-[22px] tracking-[-0.03em] text-fg/45 md:px-11 md:text-[26px]">
              {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
