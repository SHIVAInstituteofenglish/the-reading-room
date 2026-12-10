# SHIVA Institute of English — Quiz Feedback Standard

All new and revised Reading Room quizzes should use the shared stylesheet:

```html
<link rel="stylesheet" href="/the-reading-room/quiz-feedback.css">
```

Add the link inside `<head>`. Do not copy the animation CSS into individual quiz pages.

## Required result markup

After submission, mark the correct answer with `correct` and the learner's selected incorrect answer with `wrong`. The stylesheet also recognises `right` / `good` and `bad` for compatibility with existing engines.

Example:

```js
options.forEach((option, index) => {
  option.classList.toggle("correct", index === correctIndex);
  option.classList.toggle("wrong", index === selectedIndex && index !== correctIndex);
});
```

For controls rendered from data, the equivalent semantic attributes are supported:

- `data-correct="true"` plus `selected` (or `is-selected`) for the correct selection.
- `data-correct="false"` plus `selected` (or `is-selected`) for an incorrect selection.

## Behaviour and accessibility

- Correct answers pulse with a green border/glow.
- Incorrect selected answers pulse with a red border/glow.
- Keep the correct answer visible after submission, even when the learner chose a different option.
- Keep explanations and score reporting independent of the animation.
- The shared stylesheet respects `prefers-reduced-motion`; do not override that preference.
- Do not animate unanswered distractors as incorrect.

## Existing engines

The shared stylesheet is loaded by the UGC NET Grand Mock Test, Literary Criticism and Theory test, 2025 PYQ practice page, and the shared Poetry & Prosody assessment engine. When adding another quiz page, include the stylesheet link and apply the semantic classes during review/submission.
