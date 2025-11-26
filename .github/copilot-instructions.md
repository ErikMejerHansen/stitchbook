# Stitchbook - AI Agent Instructions

## Project Overview
React + TypeScript app for generating customizable crochet patterns for fantasy characters. Users select character features (race, hair, equipment) and receive printable crochet instructions.

## Architecture

### View Flow (Hash-based Routing)
Three views managed in `App.tsx`:
- `intro` → `builder` → `pattern`
- URL state: `#builder` or `#pattern?Race=human&Hair=bald&name=...`
- Navigation: Hash changes trigger `useEffect` to parse URL and restore state
- Browser back/forward supported via `popstate` and `hashchange` listeners

### State Management Pattern
**Single source of truth**: `selectedOptions` (Record<string, string>) in `App.tsx`
- Keys are category names ("Race", "Hair", etc.)
- Values are option values ("human", "bald", etc.)
- State flows down to `CardBuilder` and `CrochetPattern` as props
- URL sync is one-way: URL changes update state, state changes push to history

### Pattern System
**Pattern lookup**: `src/patterns/index.ts`
- Imports JSON files statically (Parcel bundles them)
- Lookup key format: `{category_slug}/{value}` (e.g., `"race/human"`)
- Category names normalized: lowercase, spaces→underscores
- Missing patterns return `null` (handled gracefully in UI)

**Pattern JSON structure** (`src/patterns/{category}/{value}.json`):
```json
{
  "title": "Human",
  "description": "Human head",
  "stitches": [
    { "step": "R1: MR6" },
    { "step": "Row 2-20: repeat", "image": "human_torso_mail.jpg" }
  ],
  "notes": "MR6 = Magic Ring"
}
```

**Image handling**: Optional `image` field in stitch steps
- Images imported statically in `utils/patternImages.ts` via `STEP_IMAGES` record
- Uses `new URL('../assets/...', import.meta.url)` for Parcel bundling
- Shared between UI rendering and PDF generation
- Missing images show "(Image not found)" message

## Development Conventions

### Enabled Options Pattern
`CharacterOption.enabled?: boolean` controls which options are ready
- Only `enabled: true` options are selectable in UI (others grayed out)
- Validation in `handleGeneratePattern` checks all categories with enabled options have selections
- Used to gate incomplete patterns during development

### Component Props Anti-pattern
`CardBuilder` takes both `initialSelections` and `onComplete(selections)`:
- Parent passes initial state
- Child maintains own state copy
- Passes back final state on completion
- This allows URL restoration without prop drilling

### Auto-advance UX
In `CardBuilder`, selecting an option triggers:
1. Update local state
2. 300ms delay
3. Auto-advance to next step
- Creates wizard-like flow without explicit "Next" clicks
- "Next" button exists but rarely needed

## Development Workflow

**Build & Dev**: Uses Parcel bundler
```bash
npm start      # Dev server (watches src/)
npm run build  # Production build to dist/
```

**Adding New Patterns**:
1. Create JSON in `src/patterns/{category}/{value}.json`
2. Import in `src/patterns/index.ts`: `import new_pattern from './category/value.json'`
3. Add to `PATTERNS` record: `'category/value': new_pattern as any`
4. Mark option as `enabled: true` in `App.tsx` categories array

**Adding Pattern Images**:
1. Place image in `src/assets/`
2. Add to `STEP_IMAGES` in `src/utils/patternImages.ts`
3. Reference in pattern JSON: `"image": "filename.jpg"`

## Key Files
- `App.tsx`: Main orchestrator, routing, state, category definitions
- `CardBuilder.tsx`: Multi-step wizard for character customization
- `CrochetPattern.tsx`: Pattern rendering, image display, progress tracking
- `utils/pdfGenerator.ts`: PDF generation logic (extracted from CrochetPattern)
- `utils/patternImages.ts`: Shared image imports for UI and PDF
- `patterns/index.ts`: Pattern registry and lookup
- `types.ts`: Core types (`Category`, `CharacterOption`)
- `patterns/README.md`: Pattern authoring guide

## Testing Status
Patterns are untested - warning displayed in UI. Contact form: info@adventurersstitchbook.quest


# Crochet Pattern Notation Guide
- FLO: Front Loop Only
- BLO: Back Loop Only
- inc: Increase (2 sc in same stitch)
- dec: Decrease (invisible decrease)
- MR6: Magic Ring with 6 stitches
- sc: Single Crochet
- ch: Chain

Use these abbreviations in pattern notes for clarity. Do not use "loops" in plural form; use "loop" instead.
