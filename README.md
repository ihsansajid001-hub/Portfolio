<p align="center">
  <img src="docs/preview.png" alt="Ehsanul Hoque — I build software that holds its shape." width="820" />
</p>

<h1 align="center">Ehsanul Hoque · Portfolio</h1>

<p align="center">
  <b><a href="https://portfolio-gilt-ten-98.vercel.app">Live site →</a></b>
  &nbsp;·&nbsp;
  <a href="https://linkedin.com/in/ehsanulhoque01">LinkedIn</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/ihsansajid001-hub">GitHub</a>
</p>

My personal portfolio: a full-stack developer's site where about 30,000 grains of sand form a figure of Zeus and then re-form into a different shape for each section as you scroll.

## Highlights

- **Sand that follows the scroll.** One WebGL point cloud morphs between five shapes: Zeus, a fiery nebula, a thunderbolt, an atom and a galaxy. A small state machine keeps the sand on the shape for the current scroll position. A fast jump goes straight to the target shape instead of playing every shape in between.
- **Zeus built from a picture.** On load, the image is turned into sand: background removal by flood fill, body depth from a distance transform, and halftone-style sampling, so the face and muscles read in grains.
- **Shaders written by hand.** Curl-noise wind, a "trapped fire" nebula, lightning surges, cursor interaction and a calm intro where light flows down the figure. The shader compiles in the background, so the page never freezes.
- **Fast and accessible.** Lighthouse scores 100 for accessibility, best practices and SEO. It respects `prefers-reduced-motion` and has a readable phone layout.
- **Working contact form.** A Next.js route handler with validation, a honeypot field and rate limiting sends email through Resend.
- **Projects with case studies.** The home page shows the top three projects; `/projects` covers each one in detail (problem, what I built, key decision, result).
- **Ready to share.** A generated Open Graph image, metadata, `robots.txt` and a sitemap.

## Built with

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · three.js and React Three Fiber · GLSL · GSAP and ScrollTrigger · Lenis · Resend · Vercel

## Project structure

```
src/
  app/                 pages, metadata, OG image, robots, sitemap, /api/contact
  components/          page sections (Hero, Work, About, Approach, Lately, Contact)
  components/sand/     the sand field: shapes, shaders, scroll and intro logic
  content/site.ts      all text and project data in one place
```

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

To make the contact form send email, copy `.env.example` to `.env.local` and fill in:

| Variable | What it is |
|---|---|
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) |
| `CONTACT_TO_EMAIL` | The inbox that receives messages |
| `CONTACT_FROM_EMAIL` | Optional sender address (defaults to Resend's test sender) |
| `NEXT_PUBLIC_SITE_URL` | Optional custom domain, used for link previews and the sitemap |

## License

The code is open to read and learn from. Please don't republish the site, its text or its design as your own.
