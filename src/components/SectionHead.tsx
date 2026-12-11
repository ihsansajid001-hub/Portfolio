import Lines, { splitHeadline } from "@/components/Lines";

/** "01 · About" label + a two-line headline (+ optional right-hand slot). */
export default function SectionHead({
  index,
  label,
  headline,
  children,
}: {
  index: string;
  label: string;
  headline: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
      <div>
        <p data-reveal className="eyebrow mb-5 flex items-center gap-2">
          <span className="text-accent">{index}</span> · {label}
        </p>
        <Lines lines={splitHeadline(headline)} className="heading text-[clamp(2.4rem,5vw,4.6rem)]" />
      </div>
      {children && <div data-reveal="0.2">{children}</div>}
    </div>
  );
}
