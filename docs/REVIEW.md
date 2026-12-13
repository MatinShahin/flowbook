# Reviewing lessons for accuracy

Flowbook's reputation rests on being right. Every lesson cites primary sources (`references`) and shows when it was last `updated`. Expert review is the next level of trust.

## How a review works

1. Pick a lesson in your field and play it end to end, including the quiz.
2. Check every scene against the lesson's further reading and your experience. Look for:
   - statements that are wrong, outdated or true only in some setups;
   - simplifications that would mislead someone in an interview or on the job;
   - quiz answers that are debatable.
3. Open an issue (the **Report a mistake** link in each lesson pre-fills one) or a pull request with fixes.
4. When the lesson is correct, add yourself to `reviewedBy` in its JSON and bump `updated`:

```json
"reviewedBy": ["Jane Doe (Staff Engineer, Payments)"],
"updated": "2027-01-15"
```

The lesson then shows **Reviewed by Jane Doe** under every scene.

## Corrections

- Reports from learners arrive as issues labelled `correction`.
- Fix the lesson, add a source if the old claim lacked one, bump `updated`, and close the issue with a link to the commit.
- Corrections are listed in `CHANGELOG.md`.
