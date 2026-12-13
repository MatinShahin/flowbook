# Notice

## An independent, original project

Flowbook is an independent open-source project created by **Matin Shahin** and published under the
**AI Innovators** brand. It is not affiliated with, endorsed by or derived from any other learning
platform, course or company.

All code, lessons, narration, quiz questions, illustrations (the people, robots, servers and other
figures are drawn in code in `src/figures.ts`), page layouts and wording in this repository were
written for this project. Ideas such as "animated diagrams" or "learning paths" are common in
education; Flowbook implements them in its own way and in its own words.

Contributors agree to the same rule: only submit work you wrote yourself or that is licensed for
reuse, and never copy text, diagrams, images or quiz questions from other courses, books or websites.
See [CONTRIBUTING.md](CONTRIBUTING.md#originality).

## Licences at a glance

| Part | Licence |
| --- | --- |
| Source code (`src/`, `scripts/`, `tests/`, config files) | [MIT](LICENSE) |
| Lesson content (`lessons/`, `docs/`) | [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) |
| AI Innovators name and logo (`public/brand/`) | All rights reserved (see below) |

## Trademarks and brand assets

"AI Innovators" and the AI Innovators logo are the property of their owner and are **not** covered
by the MIT or CC BY licences. You may show them unmodified to refer to this project. If you fork
Flowbook to publish your own site, replace `public/brand/` and the `BRAND` settings in
`src/config.ts` with your own name and logo.

"Flowbook" is the name of this project. Forks should use a different name or make clear that they
are unofficial.

Other product names that appear inside lessons (for example cloud services, databases and
protocols) are mentioned only to teach how they work. They belong to their owners, and their use
does not imply endorsement.

## Third-party software and fonts

Flowbook has **no runtime dependencies**. The built site uses:

| Component | Use | Licence |
| --- | --- | --- |
| Inter, Nunito, Space Grotesk, Source Serif 4, JetBrains Mono | fonts, loaded from Google Fonts | SIL Open Font License 1.1 |
| Emoji | drawn by the visitor's own system font | not distributed |
| Web Speech API | narration, provided by the visitor's browser | not distributed |

Development tools (not shipped in the site):

| Tool | Licence |
| --- | --- |
| Vite | MIT |
| TypeScript | Apache-2.0 |
| Playwright | Apache-2.0 |

## Disclaimer

Lessons simplify real systems for teaching. Figures such as latency, cost and availability in the
Blueprint Lab are rough estimates for learning, not engineering or financial advice.
