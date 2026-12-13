# Contributing to Flowbook

Thanks for helping! The most valuable contribution is **a new lesson**, and you don't need to touch any TypeScript to write one.

## Add a lesson in 7 steps

0. **Pick a topic** from [docs/CURRICULUM.md](docs/CURRICULUM.md) and comment on its issue (or open one) so nobody duplicates it.
1. **Fork and clone**, then run `npm install && npm run dev`.
2. **Open the Lesson Studio** at `http://localhost:5173/#/studio` and start from the template or a similar lesson. It validates as you type and plays your draft. (Or copy an existing lesson by hand.)
3. **Save it** as `lessons/<id>.json` (Copy JSON or Download in the Studio). The `id` must match the file name (lowercase, dashes).
4. **Lay out the nodes.** The canvas is 800×450 and `x`/`y` are each box's centre. Default boxes are 150×64; set `w` for longer labels.
5. **Write the steps.** Save the file and the dev server reloads instantly, so you can tune the timing as you go.
6. **Place it in a module:** add its `id` to the right module in [`src/paths.ts`](src/paths.ts) (a unit test reminds you if you forget).
7. **Run `npm test`** (and `npm run test:e2e` if you changed code), then open a PR. CI runs everything.

## Optional lesson features

| field | where | what it does |
| --- | --- | --- |
| `objectives` | lesson | "In this lesson you will..." bullets |
| `metrics` | lesson | up to 4 metric cards, e.g. `[{"id": "lat", "label": "Latency"}]` |
| `metrics` | step | new values, e.g. `{"lat": {"value": "3 ms", "tone": "good"}}`; values carry forward to later scenes |
| `phase` | step | `scenario`, `idea`, `how`, `action`, `techniques`, `watch-out`, `recap` |
| `keyIdea` | step | a highlighted callout (shown as a Tip in `techniques` scenes and a Watch out in `watch-out` scenes) |
| `tip` / `watchOut` | step | extra green / amber callouts in the Explain panel |
| `changes` | step | up to 5 "What changed in this scene" bullets; by default they are worked out from flows, metrics and `nodeText` |
| `takeaways` | lesson | up to 6 bullets for the last scene; by default the lesson's key ideas |
| `caption` | step | the subtitle over the diagram (defaults to the title) |
| `modes` | lesson | alternate versions, e.g. `[{"id": "https", "label": "HTTPS"}, {"id": "http", "label": "HTTP"}]` |
| `nodeText` | step | change a box's label/sub from this scene on, e.g. `{"i3": {"sub": "mid"}}` |
| `variants` | step | per-mode overrides: `{"http": {"narration": "...", "flows": [...]}}` |

Wrap words in `**double asterisks**` in narration, key ideas, and objectives to bold them.

A good lesson arc: **scenario** (a concrete problem), **idea**, 2-3 **how** scenes, **action**, **watch-out**, **recap**.

## Figures and carriers

Any node with an `icon` is drawn as an illustration chosen from the icon: 👤 👩‍💻 🧑‍💼 → a person, 👥 → a group, 🤖 or a label containing "agent" → a robot, 🧠 → an AI chip, 🖥️ ⚙️ → a server, 🗄️ ⚡ → a database, 📱 → a phone, 💻 → a laptop, 🌐 → a globe, ☁️ → a cloud, 🛡️ → a shield, 📨 → a queue, 🔐 → a vault, 📄 📚 → documents, anything else → a cube with the icon on top. Set `"figure"` to choose one explicitly, or `"figure": "box"` for a plain box. Nodes without an icon (array cells, tree nodes) stay as boxes.

Figures need about 50px above and 70px below their centre, and roughly 125px vertically between rows. A 4 × 3 grid at x = 100/300/500/700 and y = 70/225/380 always fits. The validator checks the layout for you.

Set `"carrier": "courier"` (walking person) or `"robot"` on a lesson to have messages carried instead of shown as dots.

## Node kinds (they set the colour)

| kind       | use for                        |
| ---------- | ------------------------------ |
| `actor`    | users, browsers, clients       |
| `service`  | servers, APIs, runtimes        |
| `model`    | LLMs and ML models             |
| `tool`     | functions, plugins, external tools |
| `store`    | databases, caches, files       |
| `queue`    | queues, streams, topics        |
| `external` | third parties, CAs, providers  |

## Flow kinds

`request` (blue, the default) · `response` (green) · `data` (amber) · `error` (red)

A flow must travel along an existing edge, and the validator enforces this.

## Originality

Flowbook only accepts original work.

- Write lessons, narration, quiz questions and diagrams **in your own words and layouts**. Do not copy or closely paraphrase text, diagrams, images or questions from other courses, books, videos or websites, including other interactive learning sites.
- Facts are fine to teach. Someone else's wording, structure and examples are not.
- Only add images, icons or fonts that are licensed for reuse, and record them in [NOTICE.md](NOTICE.md).
- By opening a pull request you confirm that you wrote the contribution or have the right to submit it, and you agree that lesson content is licensed under [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) and code under [MIT](LICENSE). Sign your commits with `git commit -s` (Developer Certificate of Origin).
- For lesson content, you also give Matin Shahin a non-exclusive, permanent right to license your contribution under other terms too (for example a commercial licence for company training). You keep the copyright, and your work stays available to everyone under CC BY-NC-SA 4.0.

## Writing guidelines

- **One idea per step.** 5-10 steps per lesson is the sweet spot.
- **Narration: 1-3 sentences, about 40 words.** It's read aloud, so write how you'd say it, and spell out symbols ("less than", not "<").
- **Use concrete examples.** `GET product:42` teaches more than `request data`.
- **Keep labels short.** Flow labels have a 40-character maximum, and code-like text reads best.
- **Accuracy over drama.** If something depends on configuration or version, say so. Link a source in your PR description.
- **Original work only.** Don't copy text or diagrams from courses, books, or other sites.
- **Add 3 quiz questions** that test understanding, not recall of wording. They also feed "Test yourself".

## Code contributions

Bug fixes and roadmap items are welcome. For anything bigger than a small fix, open an issue first so we can agree on the approach. Run `npm run build` before pushing; it validates, type-checks, and builds.
