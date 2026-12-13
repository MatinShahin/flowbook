# Accessibility

Flowbook aims to meet **WCAG 2.2 level AA**.

## What is checked automatically

`tests/e2e/a11y.spec.ts` runs [axe-core](https://github.com/dequelabs/axe-core) with the WCAG 2.0, 2.1 and 2.2 A/AA rules on the home page, a lesson, a finished lesson with its quiz, Practice, Credentials, the Blueprint Lab, the interview challenges, the Studio, About and a pre-rendered lesson page, in both light and dark themes. Any violation fails the build.

## Built in

- **Keyboard:** every control is reachable with Tab; lessons have shortcuts (`?` lists them); a "Skip to content" link is the first stop on every page.
- **Screen readers:** each diagram describes the current scene (its parts and which message goes where); narration text is always on screen in the Notes panel; buttons are named by their visible text.
- **Motion:** animations respect `prefers-reduced-motion`; autoplay and prediction prompts never start on their own.
- **Contrast:** all text meets 4.5:1 (large text 3:1) in light and dark themes and every colour palette.
- **Text size and fonts:** three text sizes and six fonts in **Make it yours** (`C`), including a highly legible system font.
- **Captions:** narration is always shown as text, and on-diagram captions can be toggled (CC).

## Known limits

- The isometric 3D view and dragging parts in the Blueprint Lab are pointer-first; the 2D view and the inspector offer the same information and actions by keyboard.
- Automated checks catch roughly a third of accessibility issues. Manual testing with NVDA, VoiceOver and keyboard-only use is welcome: please [report problems](../.github/ISSUE_TEMPLATE) as issues.
