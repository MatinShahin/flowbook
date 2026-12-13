# Changelog

All notable changes to Flowbook are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
