Pattern storage
================

This folder contains per-option crochet pattern definitions. Each file is a small JSON
document describing the stitches or steps for a specific option (for example, the
`race/human` pattern or the `torso/cloak` pattern).

Structure
---------
- Organize by category slug (lowercase, spaces replaced with underscore), e.g.:
  - `race/human.json`
  - `torso/cloak.json`
- JSON shape (example):

```json
{
  "title": "Human",
  "description": "Basic human body shape",
  "stitches": [
    { "step": "Ch 6, join" },
    { "step": "Round 1: 6 sc in ring" }
  ],
  "notes": "Use worsted weight yarn and 3.5mm hook"
}
```

How to use
----------
Import `src/patterns/index.ts` and call `getPattern(category, value)` to load the JSON.
