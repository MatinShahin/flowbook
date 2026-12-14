# Changelog

All notable changes to Flowbook are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.1.3] - 2026-12-14

### Changed
- All lessons: each path section has its own colour, emoji, lesson count and a link to its outline; module numbers and card edges use the path colour.
- Path pages have an "All paths" button that returns to the path cards on the home page.

## [1.1.2] - 2026-12-14

### Added
- Every learning path has its own page: overview, progress ring, modules on a timeline with every lesson and its status, and links to the exam, interview questions and practice. Path cards on the home page open it.

### Changed
- The lesson filter shows each path with its icon and lesson count, and links to the path outline.
- On wide screens the header uses a wider frame, so the logo and buttons sit evenly at the edges.
- The topic ticker moves slowly enough to read.
- Practice arena: selected paths show a check mark instead of solid blue.
- Credentials and Blueprint Lab: cards and panels line up with no empty gaps; the Studio editor fills its column.
- Every page starts its header at the same height.
- Section headings use gradient lettering with a short accent rule.
- Prose no longer uses dashes as separators: the next-lesson line, empty exam scores and challenge stars read naturally.

## [1.1.1] - 2026-12-14

### Added
- Interview prep now has 18 questions in every field, 342 in total, with a loading state while a field opens.
- Glossary is in the main menu.

### Changed
- Glossary terms are shown as cards in a grid, each with its lesson link.
- Interview and challenge cards keep their footer on one line at the same height.
- New menu icons for Blueprint Lab and Glossary.
- On screens narrower than 1420 pixels the menu moves to its own row so nothing is cut off.

## [1.1.0] - 2026-12-13

### Added
- **Interview prep**: 342 questions in 19 fields with written answers, a strong-answer checklist, sources, links to lessons, a level filter, "I know this" tracking and a timed mock interview with self-scoring that leads into the field's exam.
- **Glossary** of 257 terms, searchable with A to Z jumps, each linked to a lesson.
- **Ctrl K search** across pages, lessons, glossary terms and interview questions.
- Pre-rendered pages for interview prep (with FAQ structured data) and the glossary; the sitemap now lists 393 URLs.
- **369 lessons across 20 paths** (up from 164 in 15).
- **New paths**: Cybersecurity (22 lessons: cryptography, PKI, identity, network defence, SOC, offensive security, governance), Architecture and Patterns (11), Data Engineering (9), Forward Deployed Engineering (10) and AI Product and Strategy (6).
- **Larger existing paths**: AI Agents (MCP lifecycle and primitives, A2A, memory pipelines, routing, long-running agents, agent identity, five Azure AI lessons), Advanced AI (18 on tuning, speech, documents, multimodal RAG, serving internals and AI product engineering), AI Quality and Safety (10), Cloud (Azure) (18), AIOps and MLOps (11), DevOps (13), Algorithms (23), System Design (18), Networking (4), Project Management (11), SDLC and ADLC (6) and three new stories.
- **Outage drills** in the Blueprint Lab: five turn-based incident simulations with a live system map, dashboard, timeline, scoring and a postmortem.
- **Deeper explanations**: every lesson now has a longer explanation on its key scene and a note on how it works in production or on Azure.
- **Scene data cards and diagram zones**: numbers, formulas and configs shown beside the diagram, and named groups such as "Private network" drawn around nodes.
- Footer buttons for LinkedIn, GitHub, the repository and feedback; a Share feedback button in the header with its own issue form.

### Changed
- Header navigation: each section has its own colour tile.
- Path cards: each path's icon sits on a tile in that path's colour, and no two paths share an icon.
- The reset view button is disabled until there is something to reset, and glides back.
- Certificate verify page states plainly what it can and cannot check, and verify links point to the site root.

### Fixed
- Opening a Blueprint Lab design in the Studio showed the default draft when the Studio had been opened earlier in the same visit.
- Pages without a main landmark now get one.
- The validator rejects duplicate quiz options.

## [1.0.0] - 2026-12-11

First public release.

### Added
- **A Machine Learning path** (10 lessons): what ML is, linear regression and gradient descent, overfitting and data splits, precision and recall, decision trees and random forests, k-means, feature engineering and leakage, neural networks and backpropagation, CNNs, and recommendation systems.
- **164 lessons** across 15 learning paths (up from 94), including tokenization, attention, sampling, prompt engineering, chunking, hybrid search, agent handoffs, reflection, computer-use agents, agent sandboxing and evaluation, mixture of experts, distillation, prompt caching, vision models, LLM-as-a-judge, PII redaction, LLM observability, feature stores, shadow rollouts, drift detection, Bloom filters, write-ahead logs, distributed locks, CQRS, backpressure, search indexes, video streaming, notifications, GraphQL, gRPC, webhooks, pagination, NAT, JWT validation, sessions vs tokens, password hashing, passkeys, zero trust, feature flags, containers vs VMs, service mesh, chaos engineering, supply-chain security, Azure storage tiers, private endpoints, Service Bus, sorting, dynamic programming, recursion, Big-O, code review, the testing pyramid, sprints, RACI, Kanban, and three new stories.
- **Further reading** on every lesson: two or three primary sources, a "last reviewed" date and a "Report a mistake" link that opens a prefilled issue.
- **Predict what happens next**: short questions before some scenes, answerable with number keys, with XP and a new badge.
- **A page per lesson** at `/lessons/<id>/` with title, description, canonical link, share image and structured data, plus a lessons index, `sitemap.xml` and `robots.txt`. Pages show the lesson text even without JavaScript.
- **About page** covering the mission, how lessons are made, privacy and licences.
- **Better narration**: a pronunciation dictionary, sentence-by-sentence speech, a ranked voice picker, and support for recorded audio files.
- **Accessibility**: automated WCAG 2.2 AA audits, a skip link, screen-reader labels for diagrams and scene buttons, and contrast fixes in light themes.
- Expert review process (`docs/REVIEW.md`, `reviewedBy` field), accessibility and narration guides, launch kit, demo GIF, Code of Conduct and security policy.

### Changed
- **Faster first load**: lessons, pages and narration text now load on demand. Initial JavaScript fell from 570 KB to about 330 KB (about 100 KB compressed), even though the number of lessons grew from 94 to 164.
- Stepper stage names are centred over their scenes.
- Licence split: code under MIT, lessons under CC BY-NC-SA 4.0.

### Fixed
- Gradient buttons no longer show a box or shadow underneath.
- Studio editor text was white on white in light mode.
- Navigation was hidden on narrow phones.

## [0.2.0] - 2026-11

### Added
- Blueprint Lab with live design review and eight interview challenges.
- Verifiable certificates with QR codes and LinkedIn integration.
- XP, levels, streaks, badges and daily challenge.
- Own line-icon set and redesigned home page.

## [0.1.0] - 2026-10

### Added
- Animated lesson player with 2D and 3D views, narration, captions and quizzes.
- Practice tests, exams and certificates.
- Lesson Studio and validator.
