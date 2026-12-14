<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-full-900-dark.png">
  <img src="public/brand/logo-full-900.png" alt="AI Innovators" width="380">
</picture>

# Flowbook

Learn how software and AI systems work by watching them run.

[Open Flowbook](https://flowbook-learn.vercel.app/) · [All lessons](https://flowbook-learn.vercel.app/lessons/) · [Write a lesson](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

[![CI](https://github.com/MatinShahin/flowbook/actions/workflows/ci.yml/badge.svg)](https://github.com/MatinShahin/flowbook/actions/workflows/ci.yml)
![Lessons](https://img.shields.io/badge/lessons-369-3653d6)
![Code: MIT](https://img.shields.io/badge/code-MIT-087247)
![Content: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-9a5b00)

<img src="docs/demo.gif" alt="A Flowbook lesson on cache-aside caching. Requests move between an app server, a cache and a database, one scene at a time, and the diagram then switches to 3D." width="780">

</div>

**[Download the Flowbook brochure (PDF)](https://flowbook-learn.vercel.app/flowbook-brochure.pdf)** · **[Full curriculum](docs/CURRICULUM.md)**

## Why I built this

When I was learning system design and machine learning, I kept running into the same two formats. Static diagrams showed the boxes but never what moved between them. Hour-long videos showed everything but were hard to pause on the one step I didn't get.

Flowbook is my attempt at something in between. Every lesson is a diagram that plays like a short film. A request leaves the client, misses the cache, hits the database, and you see the latency number change as it happens. You can step forward and back, switch to 3D, slow it down, or read the narration instead of listening to it.

It's free, it needs no account, and it doesn't track you. The whole project is open source, and every lesson is a small JSON file that anyone can fix or extend.

*Matin Shahin*

## What's inside

369 lessons in 20 paths, with 2,241 animated scenes and 760 quiz questions:

Machine Learning · LLM Foundations · AI Agents · Advanced AI · AI Quality and Safety · System Design · Networking and APIs · Identity and Security · Cybersecurity · Architecture and Patterns · DevOps · Cloud (Azure) · AIOps and MLOps · Data Engineering · Forward Deployed Engineering · AI Product and Strategy · Algorithms · SDLC and ADLC · Project Management · Stories

| | |
| --- | --- |
| <img src="docs/screenshots/home.jpg" alt="Flowbook home page with the animated hero and learning stats"> | <img src="docs/screenshots/path.jpg" alt="The System Design path page with its modules and progress ring"> |
| The home page: 20 learning paths, a daily challenge and your progress. | Every path has its own page with modules, lessons and your progress. |
| <img src="docs/screenshots/lesson.jpg" alt="Lesson player showing the cache-aside lesson in 2D"> | <img src="docs/screenshots/lesson-3d.jpg" alt="The RAG lesson in 3D with the dark theme"> |
| Every scene has narration, live metrics and a diff of what changed since the last one. | Press 3 to switch any lesson to a rotatable 3D view. |
| <img src="docs/screenshots/predict.jpg" alt="A prediction question asking where the load balancer sends the next request"> | <img src="docs/screenshots/blueprint-lab.jpg" alt="Blueprint Lab interview challenges"> |
| Before some scenes the lesson asks you to predict what happens next. | The Blueprint Lab: design a system and get reviewed as you build. |
| <img src="docs/screenshots/interview.jpg" alt="System Design interview questions with an answer open"> | <img src="docs/screenshots/glossary.jpg" alt="The glossary with term cards and an A to Z index"> |
| Interview prep: written answers, a strong-answer checklist and a mock interview. | The glossary: every term in plain words, linked to the lesson that shows it. |

### Learning

- Every learning path has its own page with its modules in order, each lesson and your progress, and links to the path's exam and interview questions.
- Lessons are grouped into stages (the setup, under the hood, live run, pitfalls, wrap-up) so you always know where you are.
- Some lessons can be replayed with a different design choice, such as round robin against least connections, or an outbox against a dual write.
- Narration uses the voices on your device and a pronunciation dictionary for terms like OAuth, k8s and p99. Lessons can also ship recorded audio.
- Key scenes go deeper with a longer explanation and a note on how it works in production or on Azure. Some scenes add a data card (numbers, formulas, configs) and named zones on the diagram.
- Every lesson ends with two or three primary sources (RFCs, papers, official docs), the date it was last reviewed, and a link to report a mistake.

### Practice

- A short quiz after each lesson, plus practice tests and timed exams for every path.
- Certificates with a verify link and QR code that you can add to LinkedIn. The verify page is upfront about its limits: exams run in the browser, so it can't prove the exam was supervised.
- XP, streaks, badges and a daily challenge. All of it stays in your browser.

### Blueprint Lab

Drag users, gateways, caches, queues, databases, models and guardrails onto a canvas. The lab points out single points of failure and missing caches, monitoring or guardrails, and estimates latency, availability and monthly cost. There are eight interview-style challenges with star ratings, and any design can be turned into a lesson draft.

**Outage drills** put you on call: an alert fires, and you investigate, name the root cause and act while customer impact grows. Some fixes help, some do nothing and some make things worse. Each of the five drills ends with a postmortem and a score for time to recover.

### Interview prep and glossary

- 342 interview questions in 19 fields, marked junior, mid-level or senior. Each has a written answer, a checklist of what a strong answer covers, sources and links to the lessons that show it.
- A mock interview mode: one question at a time with a three-minute timer, then reveal the model answer and tick what you covered. Each field ends with its timed exam and certificate.
- A glossary of 257 terms in plain words, each linked to a lesson, and Ctrl K search across lessons, terms, questions and pages.

### For teachers and contributors

- Link to any scene, embed a lesson in a blog or LMS, or present it full screen.
- Write lessons in the browser with the Lesson Studio, which validates as you type.
- Each lesson also has its own page with a proper title, description and share image, so links look right on LinkedIn, Slack and in search results.

## Quality

I wanted this to hold up to scrutiny, so the project checks itself:

- A lesson validator rejects broken references, overlapping boxes, lines that cut through boxes, text that is too long, and lessons without sources or a review date.
- Playwright plays every scene of every lesson in Chrome on desktop and phone sizes.
- axe checks ten key pages against WCAG 2.2 AA in both light and dark themes. The app works with a keyboard, screen readers and reduced motion.
- The first load is about 100 KB of compressed JavaScript. Lessons load only when you open them.
- No runtime dependencies, no cookies, no analytics.

## Run it locally

You need Node.js 22 or later.

```bash
git clone https://github.com/MatinShahin/flowbook.git
cd flowbook
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm test` | Validates every lesson and runs the unit tests (about a second) |
| `npm run test:e2e` | Browser tests: every lesson, exams, the lab, accessibility and phone layouts |
| `npm run build` | Builds the site into `dist/`, including a static page per lesson and `sitemap.xml` |
| `npm run og` | Regenerates the link preview images |
| `npm run demo-gif` | Re-records `docs/demo.gif` (needs ffmpeg) |

Before the first browser test run, install Chromium with `npx playwright install chromium`.

## Deploying

The live site runs on Vercel. To host your own copy, import the repository at [vercel.com/new](https://vercel.com/new). The settings in `vercel.json` are picked up automatically, and the build uses the address Vercel assigns for canonical links and the sitemap. Any static host works too: run `npm run build` and upload `dist/`.

GitHub Actions runs the full test suite on every push and pull request.

## Writing a lesson

A lesson is a list of nodes (the boxes), edges (the lines) and steps. Each step has narration and flows, which are messages that travel along an edge.

```json
{
  "id": "cache-aside",
  "title": "Cache-Aside (Lazy Loading)",
  "track": "System Design",
  "summary": "Check the cache, fall back to the database, invalidate on write.",
  "nodes": [
    { "id": "app",   "label": "App server", "icon": "⚙️", "kind": "service", "x": 350, "y": 225 },
    { "id": "cache", "label": "Cache",      "icon": "⚡", "kind": "store",   "x": 630, "y": 90 }
  ],
  "edges": [{ "from": "app", "to": "cache" }],
  "steps": [
    {
      "title": "Check the cache first",
      "narration": "The app looks up product:42 in the cache.",
      "flows": [{ "from": "app", "to": "cache", "label": "GET product:42" }]
    }
  ]
}
```

The JSON Schema in `schema/` gives you autocomplete in VS Code. [CONTRIBUTING.md](CONTRIBUTING.md) has the full guide, and [docs/REVIEW.md](docs/REVIEW.md) explains how lessons are checked for accuracy.

## Project layout

```
lessons/        one JSON file per lesson
schema/         JSON Schema for lessons
src/            the app: player, home page, paths, lab, exams, certificates, studio
scripts/        validator, pre-renderer, preview images, screenshots
tests/          unit tests and Playwright browser tests
docs/           curriculum, review process, accessibility, narration, launch notes
```

## Roadmap

Recorded narration for every lesson, expert review of each path, translations, video export, and branching scenes ("what if the cache is down?"). Suggestions are welcome in [issues](https://github.com/MatinShahin/flowbook/issues).

## Contributing

Typo fixes, better sources and new lessons are all welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

The source code is under the [MIT License](LICENSE). Lessons and curriculum (`lessons/`, `docs/`) are under [CC BY-NC-SA 4.0](LICENSE-CONTENT.md): you can share and adapt them for non-commercial use with credit. The AI Innovators name and logo are not covered by either license; see [NOTICE.md](NOTICE.md).

Flowbook is an independent project. All lessons, illustrations and code were written for it.

## Developer

<img src="docs/developer.jpg" alt="Matin Shahin" width="180" align="left">

**[Matin Shahin](https://www.linkedin.com/in/matinshahin/)**

- Founder, Chairman & CTO
- Principal Applied AI Research Scientist
- AI Entrepreneur
- Co-founder & Research Director, **Geoenergy Engineering Research Lab**

<br clear="left">

---

<div align="center">
<sub>Made by <a href="https://www.linkedin.com/in/matinshahin/">Matin Shahin</a> · AI Innovators</sub>
</div>
