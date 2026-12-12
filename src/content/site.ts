// ─────────────────────────────────────────────────────────────
//  YOUR CONTENT LIVES HERE.
//  Edit this file to change everything on the site — no need to
//  touch the components. Lines marked "TODO" still need your input.
//  Text inside *asterisks* in headlines is shown dimmed.
// ─────────────────────────────────────────────────────────────

export const site = {
  firstName: "Ehsanul Hoque",
  handle: "ehsanul", // shown next to the logo
  role: "Full-Stack Developer", // shown in the browser tab and footer
  email: "you@example.com", // TODO — the address shown publicly (the contact form works without it)
  resumeUrl: "/resume.pdf", // TODO — put resume.pdf in /public
  // The address the site lives at, for link previews. Overridden by the
  // NEXT_PUBLIC_SITE_URL setting once you have your own domain.
  url: "https://www.ehsanulhoque.me",
  year: 2026,

  // Put a Zeus 3D model at public/models/zeus.glb, then set this to
  // "/models/zeus.glb". Leave it empty to use the built-in sand Zeus.
  zeusModel: "",
  // Or turn a picture into sand: any image with a plain background works.
  // Used when zeusModel is empty. Only use a picture you have the rights to.
  // Set to "" to use the built-in code-sculpted bust instead.
  zeusImage: "/zeus.png",
  // How much of the figure to show, from the top: 1 = whole figure, 0.6 = head to waist
  zeusImageCrop: 1,

  hero: {
    eyebrow: "Portfolio 2026",
    eyebrowNote: "Full-stack · Applied AI · Secure systems",
    headline: "I build software *that holds its shape.*",
    lede:
      "Full-stack products with AI inside them — from the database to the last pixel. Built to be fast, secure and still standing when the load arrives.",
    commands: ["whoami", "ls ./projects", "open resume.pdf", "ping --hire"],
  },

  stack: ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Express", "Supabase", "PostgreSQL", "MySQL", "Flutter", "Python", "Docker", "Git", "Linux", "Figma"],

  about: {
    headline: "Curious by default. *Precise by habit.*",
    body:
      "I build full-stack products with AI inside them, and I care about making them secure and fast. I like the whole journey: the data model, the API, the interface people touch, and the pipeline that ships it.",
    // Three short facts shown beside the paragraph
    facts: [
      { label: "Focus", value: "Full-stack, applied AI" },
      { label: "Exploring", value: "Secure system design" },
      { label: "Replies", value: "Within a day" },
    ],
    stats: [
      { value: 14, suffix: "", label: "public projects" },
      { value: 2, suffix: "", label: "international hackathons" },
      { value: 5, suffix: "", label: "languages I ship in" },
      { value: 15, suffix: "", label: "spoken languages translated" },
    ],
  },

  // Each project plays in a console: a question is typed, the "sources"
  // (its stack) are read, the answer streams in and the outcome appears.
  // Projects with featured: true are on the home page; all of them are
  // on the Projects page.
  projects: [
    {
      title: "PeaceHub Lifestyle",
      featured: true,
      kind: "AI wellness platform",
      year: "2026",
      summary: "Turns everyday health logs into one clear score, and tells you what to change next.",
      prompt: "What does PeaceHub do?",
      sources: [
        { name: "Next.js", detail: "24 pages" },
        { name: "API routes", detail: "8 endpoints" },
        { name: "Supabase", detail: "Postgres + auth" },
      ],
      answer:
        "It turns sleep, fitness, nutrition, mood and hydration logs into one 0–100 Life Performance Score, then uses Llama 3.3 to suggest what to change next. I built it end to end: onboarding, dashboards, streaks, weekly reports and sign-in.",
      outcome: { value: "5", label: "areas of life in one score" },
      github: "https://github.com/ihsansajid001-hub/Health_Tracker",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Wellness apps track one thing at a time — sleep here, calories there — so nobody sees the whole picture or knows what to fix first.",
        built: "A Next.js and Supabase platform with onboarding, six tracking areas, streaks, weekly reports and Google sign-in. Every log feeds one 0–100 Life Performance Score, and Llama 3.3 (through Groq) turns the trends into concrete suggestions.",
        decision: "Supabase for the database and sign-in together, so security rules live next to the data instead of in hand-written API code. Groq for the AI, because suggestions should appear while the dashboard loads, not after.",
        result: "One score that answers \"how am I doing?\", 24 pages and 8 API endpoints, documented down to setup, deployment and safety guidelines.",
      },
    },
    {
      title: "Real-time Speech Translator",
      featured: true,
      kind: "Cross-platform app",
      year: "2026",
      summary: "Speak in one language, the other person hears another — on phone, desktop or web.",
      prompt: "How does the translator work?",
      sources: [
        { name: "Flutter", detail: "1 codebase, 5 platforms" },
        { name: "AI workers", detail: "3 services" },
        { name: "Redis Streams", detail: "message queue" },
      ],
      answer:
        "The Flutter app streams audio over WebSockets to a Node gateway. Redis Streams hands it to three Python workers: Whisper turns speech into text, NLLB-200 translates it, and Coqui speaks it back. I chose a queue so each AI step can scale on its own.",
      outcome: { value: "15", label: "languages, both directions" },
      github: "https://github.com/ihsansajid001-hub/Translating-App",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Two people without a shared language need to talk in real time. Most translation apps make you type, wait and pass the phone back and forth.",
        built: "A Flutter app for Android, iOS, desktop and web that streams speech over WebSockets to a Node gateway. Three Python workers do the heavy lifting: Whisper for speech-to-text, NLLB-200 for translation, Coqui for the voice.",
        decision: "A Redis Streams queue between the gateway and the AI workers. Speech recognition, translation and voice are separate services, so the slowest step can scale on its own without holding up the rest.",
        result: "Bi-directional translation across 15 languages from a single codebase, with conversation history and offline queueing when the connection drops.",
      },
    },
    {
      title: "First Language AI",
      featured: true,
      kind: "Multilingual AI",
      year: "2026",
      summary: "A translator and AI chat for people who think best in their first language.",
      prompt: "Who is First Language AI for?",
      sources: [
        { name: "Languages", detail: "12+ supported" },
        { name: "Node + Express", detail: "83 modules" },
        { name: "Web Speech API", detail: "voice in and out" },
      ],
      answer:
        "For people who think in Bangla, Malay, Arabic, Urdu, Dari and more. You type or speak, and hear the answer read back in native pronunciation. I built it for the IIEC 2026 global innovation platform, with rate limiting and input checks on the server.",
      outcome: { value: "IIEC", label: "2026 global innovation entry" },
      github: "https://github.com/ihsansajid001-hub/First_Language_AI",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Millions of people think and speak best in Bangla, Urdu, Dari or Malay, but most AI tools are built English-first and feel foreign to them.",
        built: "A translator and AI chat in 12+ languages. You type or speak, and hear the answer read back in native pronunciation — with document and image reading added along the way.",
        decision: "The browser's Web Speech API for voice, so speaking works without extra installs. On the server, rate limiting and input checks from day one, because a public AI endpoint is an easy target.",
        result: "Entered on the IIEC 2026 global innovation platform as a working product, not a mock-up.",
      },
    },
    {
      title: "GiftLink",
      featured: false,
      kind: "Full-stack web app",
      year: "2026",
      summary: "A marketplace for giving away household items instead of throwing them out.",
      prompt: "What is GiftLink?",
      sources: [
        { name: "React", detail: "frontend" },
        { name: "Express", detail: "REST API" },
        { name: "GitHub Actions", detail: "CI workflow" },
      ],
      answer:
        "People list things they no longer need and others claim them. I built the React frontend, the Express API with search, sign-up and login, and a CI workflow that checks every push.",
      outcome: { value: "5", label: "core user flows" },
      github: "https://github.com/ihsansajid001-hub/fullstack-capstone-project",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Good household items get thrown away because giving them to someone nearby is more effort than the bin.",
        built: "A React frontend and an Express API for listing items, searching, viewing details, signing up and logging in — planned from written user stories.",
        decision: "A CI workflow on GitHub Actions from the start, so every push is checked before it can break the main branch.",
        result: "Five complete user flows, from sign-up to claiming an item.",
      },
    },
    {
      title: "Tax Calculator Pipeline",
      featured: false,
      kind: "DevOps",
      year: "2026",
      summary: "A small app with a full delivery pipeline: tested, containerised and deployed.",
      prompt: "What does the pipeline do?",
      sources: [
        { name: "Docker", detail: "container image" },
        { name: "Tekton", detail: "4 pipeline files" },
        { name: "Tests", detail: "Jasmine + unit" },
      ],
      answer:
        "Every change runs the tests, builds a Docker image, pushes it to a registry and deploys it to the cloud — with GitHub Actions and a Tekton pipeline. The app is simple on purpose; the point is the path to production.",
      outcome: { value: "1", label: "push to deploy" },
      github: "https://github.com/ihsansajid001-hub/juphc-tc_pipeline",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Code that only works on one laptop isn't finished. The hard part of shipping is the path from a commit to a running service.",
        built: "A tax calculator wrapped in a full delivery pipeline: unit tests, a Docker image, a registry push and a cloud deployment, run by GitHub Actions and Tekton.",
        decision: "Keep the app deliberately small so all the attention goes to the pipeline: tests that gate the build, and a container that runs the same everywhere.",
        result: "One push takes a change from commit to a tested, deployed service.",
      },
    },
    {
      title: "AIU Medical Services",
      featured: false,
      kind: "Progressive web app",
      year: "2026",
      summary: "Medical approval slips for students, without the queue at the student affairs office.",
      prompt: "What problem does it solve?",
      sources: [
        { name: "Service worker", detail: "works offline" },
        { name: "Local storage", detail: "no server" },
        { name: "Print", detail: "ready-made slips" },
      ],
      answer:
        "Students request a medical approval slip, track its status and print it once approved — from their phone, even offline. It is installable like an app and needs no server to run.",
      outcome: { value: "0", label: "trips to the office" },
      github: "https://github.com/ihsansajid001-hub/AIU-Medical-Service",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Students queue at the student affairs office for medical approval slips — paperwork that could be done from a phone.",
        built: "A progressive web app where students submit a request, track its status and print the approved slip. It installs like an app and works offline.",
        decision: "No server at all: the data lives in the browser and a service worker caches the app. Nothing to host or maintain, and it works on a weak campus connection.",
        result: "The whole request-to-slip process without a trip to the office.",
      },
    },
    {
      title: "Student Records Engine",
      featured: false,
      kind: "Data structures",
      year: "2026",
      summary: "Student records on a hand-written binary search tree, with my own sorting algorithms.",
      prompt: "What's inside?",
      sources: [
        { name: "Java", detail: "no libraries" },
        { name: "Algorithms", detail: "2 sorts" },
        { name: "CSV", detail: "import + export" },
      ],
      answer:
        "Records live in a binary search tree I wrote from scratch. Quick sort orders them by CGPA, merge sort by name, and the whole set loads from and saves to CSV files.",
      outcome: { value: "BST", label: "built from scratch" },
      github: "https://github.com/ihsansajid001-hub/Student-management-System",
      live: "",
      // The full story, shown on the Projects page
      caseStudy: {
        problem: "Libraries hide how data structures actually behave. I wanted to build one and feel the trade-offs myself.",
        built: "A Java records system on a binary search tree I wrote from scratch, with quick sort by CGPA, merge sort by name, and CSV import and export.",
        decision: "Two different sorts on purpose: quick sort is fast on average for numbers; merge sort is stable, so students with the same name keep their order.",
        result: "Every operation written and understood from first principles, without a single library call.",
      },
    },
  ],

  principles: [
    { title: "Understand first", body: "I read the problem twice and the code three times before I change a line." },
    { title: "Measure, don't guess", body: "Every speed-up and every claim comes with a number I can show you." },
    { title: "Ship small, ship often", body: "Working software beats perfect plans. Small steps, reviewed and tested." },
    { title: "Design is part of it", body: "Good engineering includes the parts people see. I care about both." },
  ],

  timeline: [
    { date: "2026", tag: "Innovation", title: "Built First Language AI for IIEC 2026", body: "A multilingual translator and AI chat, entered on the IIEC global innovation platform." },
    { date: "2026", tag: "Hackathons", title: "Competed in two international hackathons", body: "Building working prototypes against the clock, with teams from different countries." }, // TODO — add exact dates or names if you like
    { date: "2026", tag: "Build", title: "Shipped PeaceHub Lifestyle", body: "An AI wellness platform on Next.js and Supabase, from onboarding to weekly reports." },
    { date: "2026", tag: "DevOps", title: "Built a full delivery pipeline", body: "Tests, Docker images and cloud deploys on every push, with GitHub Actions and Tekton." },
  ],

  socials: [
    { label: "GitHub", href: "https://github.com/ihsansajid001-hub" },
    { label: "LinkedIn", href: "https://linkedin.com/in/ehsanulhoque01" },
  ],

  contact: {
    headline: "Let's build something *legendary.*",
    lede: "Have a hard problem or an ambitious idea? Tell me about it. I reply within a day.",
  },
} as const;

export type Project = (typeof site.projects)[number];
