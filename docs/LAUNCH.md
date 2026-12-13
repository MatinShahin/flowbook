# Launch kit

A checklist and ready-to-edit posts for launching Flowbook. Edit the wording so it sounds like you. Posts that read as copy-pasted marketing tend to do poorly on every one of these sites.

## Before launch

- [x] GitHub username and LinkedIn URL are set in `src/config.ts`.
- [ ] Push to GitHub and check that the CI run is green.
- [ ] Import the repository on Vercel (project name `flowbook-learn`) and open the live site.
- [ ] Open the live site on a phone and a laptop: home page, one lesson, an exam, the Blueprint Lab.
- [ ] Paste a lesson link (for example `/lessons/cache-aside/`) into LinkedIn's Post Inspector and a Slack chat to check the share preview.
- [ ] Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- [ ] Repository settings: add a description, the website link, and topics (`system-design`, `ai`, `llm`, `education`, `interactive`, `open-source`, `learning`).
- [ ] Upload `public/og/flowbook.jpg` as the repository's social preview image.
- [ ] Pin the repository on your GitHub profile.
- [ ] Turn on **Discussions** and **Private vulnerability reporting**.
- [ ] Open 5-10 "good first issue" tickets from `docs/CURRICULUM.md` so visitors have somewhere to start.
- [ ] Ask two or three people with real experience to review one track each (`docs/REVIEW.md`), and add them to `reviewedBy`.

## Timing

Post on a Tuesday, Wednesday or Thursday morning, US Eastern time. Launch on one site per day rather than everywhere at once, so you can reply to every comment. Replies in the first two hours matter most.

## LinkedIn

> I spent the last few months building something I wished existed when I was learning system design and AI: **Flowbook**.
>
> It teaches how software works through diagrams that play themselves. You watch a request hit a cache, miss, fall back to the database, and see the latency change, one scene at a time, with narration.
>
> It has 369 free lessons in 20 paths: machine learning, LLMs, agents, RAG, system design, cybersecurity, DevOps, Azure, data engineering, forward deployed engineering, algorithms and more. Every lesson cites its sources. There are quizzes, exams, certificates you can verify, a lab where you design systems and get instant feedback, and outage drills where you fix a broken system against the clock.
>
> No account, no paywall, no tracking. It's open source, and every lesson is a small JSON file anyone can improve.
>
> If you try it, I'd love to hear which lesson helped most, and which one got something wrong.
>
> [link]
>
> #SystemDesign #AI #OpenSource #Learning

Put the link in the first comment if you find LinkedIn shows posts with links to fewer people. Add the demo GIF or a short screen recording; posts with video usually travel further.

## Hacker News (Show HN)

**Title:** Show HN: Flowbook - learn system design and AI through animated, narrated diagrams

**First comment:**

> Hi HN, I built Flowbook because I learn best by seeing a system move, and most material is either static diagrams or long videos.
>
> Each lesson is a JSON file (nodes, edges, steps). A small engine animates messages along the edges, narrates each scene with the Web Speech API, and computes a "what changed" diff between scenes. There's an optional 3D view, quizzes, and a "predict what happens next" prompt before some scenes.
>
> Some technical details:
> - Static site, Vite + TypeScript, no runtime dependencies. Each lesson is code-split and pre-rendered to its own page for search and link previews.
> - A validator rejects lessons with broken references, overlapping boxes or lines drawn through boxes; Playwright plays every scene of every lesson in CI, and axe runs WCAG checks.
> - Code is MIT; lessons are CC BY-NC-SA.
>
> I'd especially value corrections. Each lesson has a "Report a mistake" link that opens a prefilled issue.

Do not ask for upvotes anywhere. HN penalises it.

## Reddit

Good places: r/learnprogramming, r/cscareerquestions (weekly threads), r/SystemDesign, r/webdev ("Showoff Saturday"), r/MachineLearning (only the self-promotion thread), r/opensource. Read each community's rules first; many allow self-promotion only on certain days.

**Title:** I made a free, open-source site that teaches system design and AI with animated diagrams

**Body:** Two or three sentences on why you built it, the GIF, the link, and one specific question ("Which topic should I add next?"). Stay in the thread and answer everyone.

## Product Hunt

- **Tagline (60 chars max):** Learn system design and AI through animated diagrams
- **Description:** 369 free lessons that play like a diagram with a narrator: watch requests, tokens and agents move step by step. Quizzes, exams, verifiable certificates and a design lab. Open source, no account.
- **Gallery:** the demo GIF, a lesson in 3D, the Blueprint Lab review, a certificate, the home page.
- **Maker comment:** the story of why you built it, what makes it different, and what you want feedback on.

## dev.to or Medium article

Write one technical article rather than an advert. Possible angles:
- "How I animate a JSON file into a narrated lesson"
- "Testing 1,000 animated scenes with Playwright"
- "Making an SVG-heavy learning app pass WCAG 2.2 AA"

Link to Flowbook at the end.

## After launch

- Reply to every issue and comment within a day for the first two weeks.
- Fix reported mistakes quickly and thank the reporter in the changelog.
- Publish a short "what I learned launching" post two weeks later. It often does as well as the launch itself.
