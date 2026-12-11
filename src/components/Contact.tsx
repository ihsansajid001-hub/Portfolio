import Link from "next/link";
import { site } from "@/content/site";
import Lines, { splitHeadline } from "@/components/Lines";
import Logo from "@/components/Logo";
import ContactForm from "@/components/ContactForm";

export default function Contact() {
  const c = site.contact;
  // the placeholder address is never shown
  const hasEmail = !site.email.endsWith("@example.com");
  return (
    <>
      <section id="contact" data-shape="4" className="relative flex min-h-[90svh] items-center px-5 py-32 md:px-8">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center text-center">
          <p data-reveal className="eyebrow mb-6 flex items-center gap-2">
            <span className="text-accent">05</span> · Contact
          </p>
          <Lines lines={splitHeadline(c.headline)} className="display text-[clamp(2.6rem,6.4vw,7rem)]" />
          <p data-reveal="0.3" className="mt-8 max-w-lg text-[18px] leading-[1.5] text-fg/70">
            {c.lede}
          </p>
          <div data-reveal="0.45" className="mt-12 flex w-full justify-center">
            <ContactForm />
          </div>
          <div data-reveal="0.55" className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {hasEmail && (
              <a href={`mailto:${site.email}`} className="btn btn-text font-mono text-[13px]">
                {site.email}
              </a>
            )}
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn btn-text">
                {s.label} <span className="arr">↗</span>
              </a>
            ))}
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-text">
              Résumé <span className="arr">↗</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="relative border-t border-line bg-ink/70 px-5 backdrop-blur-md pb-10 pt-16 md:px-8">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/#top" className="flex items-center gap-2.5 text-[17px] tracking-[-0.03em]">
              <Logo className="h-[18px] w-[18px] text-accent" />
              {site.handle}
            </Link>
            <p className="mt-4 max-w-xs text-[15px] text-fg/55">
              {site.role}. Fast, careful software, from the database to the last pixel.
            </p>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow mb-4">Sections</p>
            <ul className="space-y-2 text-[15px] text-fg/70">
              {["Work", "About", "Approach", "Lately", "Contact"].map((l) => (
                <li key={l}><Link href={`/#${l.toLowerCase()}`} className="hover:text-fg">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul className="space-y-2 text-[15px] text-fg/70">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg">{s.label} ↗</a>
                </li>
              ))}
              <li><a href={site.resumeUrl} className="hover:text-fg">Résumé ↗</a></li>
            </ul>
          </div>
        </div>
        <div className="eyebrow mx-auto mt-16 flex max-w-[1440px] flex-col justify-between gap-2 border-t border-line pt-6 md:flex-row">
          <span>© {site.year} {site.firstName}</span>
          <span>Built with Next.js, Three.js and about 30,000 grains of sand.</span>
        </div>
      </footer>
    </>
  );
}
