# Stitchbook - AI Agent Instructions

## Project Overview
React 19 + TypeScript app for generating customizable crochet patterns for fantasy characters. Users select character features (race, hair, equipment) and receive printable crochet instructions with PDF export.

**Build system**: Parcel (not Vite despite vite-env.d.ts reference)
```bash
npm start      # Dev server with hot reload
npm run build  # Production build to dist/ with --public-url /
```

## Architecture

### View Flow (Hash-based Routing)
Three views in `App.tsx`: `intro` → `builder` → `pattern`
- URL examples: `#builder`, `#pattern?Race=human&Hair=bald&name=Sir%20Loops-a-Lot`
- Back/forward navigation: `popstate` and `hashchange` listeners restore state from URL
- **Critical**: URL parsing validates options against categories array before restoring state

### State Management Pattern
**Single source of truth**: `selectedOptions` (Record<string, string>) in `App.tsx`
```tsx
// Keys are category names, values are option values
{ "Race": "human", "Hair": "bald", "Torso": "mail" }
```
- State flows down to `CardBuilder` and `CrochetPattern` as props
- **Anti-pattern**: `CardBuilder` maintains internal copy, returns final state via `onComplete`
- This enables URL restoration without prop drilling

### Pattern System Architecture
**Pattern lookup** in `src/patterns/index.ts`:
```typescript
// Category names normalized: lowercase, spaces→underscores
getPattern("Torso", "mail", "human") // → checks "torso/human/mail" first
getPattern("Hair", "bald")            // → checks "hair/bald"
```

**Race-specific patterns**: Torso and Legs patterns have race-specific fallbacks
```
patterns/
  torso/
    human/chain.json  # Race-specific
    dwarf/plate.json
  legs/
    human/boots.json
    elf/sabatons.json
```
- `getPattern` checks race-specific path first (`torso/human/mail`), falls back to `torso/mail`
- **Must pass** `selectedRace` from `selectedOptions['Race']` for race-aware lookup

**Pattern JSON structure**:
```json
{
  "title": "Chain Mail",
  "description": "Chain mail torso with pauldrons",
  "stitches": [
    { "step": "R1: ch22, form ring, sc1" },
    { "step": "R7: *{ch2, skip 2, BLO slst}*", "image": "human_torso_mail.jpg" },
    { "step": "Pauldrons" }
  ],
  "notes": "Optional materials notes"
}
```

### Image Handling (Critical for PDF Generation)
**Two-stage process**:
1. **Static imports** in `utils/patternImages.ts`:
   ```typescript
   export const STEP_IMAGES: Record<string, string> = {
     'human_torso_mail.jpg': new URL('../assets/human_torso_mail.jpg', import.meta.url).toString(),
   };
   ```
2. **Pattern reference**: `"image": "human_torso_mail.jpg"` in stitch step

**Why**: Parcel requires static `new URL()` for bundling. Runtime paths won't work in production.
- Missing images show "(Image not found)" in UI/PDF
- Shared between `CrochetPattern.tsx` and `pdfGenerator.ts`

## Development Conventions

### Enabled Options Pattern
`CharacterOption.enabled?: boolean` gates incomplete patterns:
```tsx
{ label: 'Dwarf', value: 'dwarf', enabled: true }  // Selectable
{ label: 'Halfling', value: 'halfling' }           // Grayed out, no pattern yet
```
- Validation in `handleGeneratePattern` requires all categories *with enabled options* have selections
- Used to incrementally add patterns during development

### Auto-advance UX
`CardBuilder` selection flow (300ms delay after selection):
1. User clicks option → update local state
2. 300ms setTimeout
3. Auto-advance to next category
- Creates wizard feel without explicit "Next" clicks
- "Next" button still exists for manual advancement

### Preview Images
`CardBuilder` shows character previews at final step:
```typescript
const PREVIEW_IMAGES: Record<string, string> = {
  'human_bald_full_beard_mail_boots_sword_shield_none': previewUrl,
};
```
- Key format: `{race}_{hair}_{facial}_{torso}_{legs}_{leftarm}_{rightarm}_{accessories}`
- Order matters: matches `categories` array order in `App.tsx`

### PDF Generation
`utils/pdfGenerator.ts` uses jsPDF with:
- A4 portrait, 15mm margins
- Page break detection: `checkAddPage(requiredSpace)`
- Images embedded via `pdf.addImage()` with base64 data URLs
- **Critical**: Images must be in `STEP_IMAGES` or they'll be skipped

## Adding Content Workflows

**New Pattern** (e.g., "Halfling" race):
1. Create `src/patterns/race/halfling.json` (see existing patterns for structure)
2. Import in `src/patterns/index.ts`: `import race_halfling from './race/halfling.json'`
3. Add to `PATTERNS` record: `'race/halfling': race_halfling as any`
4. Mark `enabled: true` in `App.tsx` categories array

**Race-specific Pattern** (e.g., Elf plate armor):
1. Create `src/patterns/torso/elf/plate.json`
2. Import in `patterns/index.ts`: `import torso_elf_plate from './torso/elf/plate.json'`
3. Add to `PATTERNS`: `'torso/elf/plate': torso_elf_plate as any`
4. `getPattern("Torso", "plate", "elf")` will find it automatically

**Pattern Image**:
1. Place image in `src/assets/` (e.g., `elf_plate.jpg`)
2. Add to `STEP_IMAGES` in `utils/patternImages.ts`:
   ```typescript
   'elf_plate.jpg': new URL('../assets/elf_plate.jpg', import.meta.url).toString(),
   ```
3. Reference in pattern JSON: `"image": "elf_plate.jpg"`

## Key Files
- `App.tsx`: Routing, state, category definitions (157 lines define all options)
- `CardBuilder.tsx`: Multi-step wizard with auto-advance (211 lines)
- `CrochetPattern.tsx`: Pattern display, progress tracking, Wake Lock API
- `utils/pdfGenerator.ts`: jsPDF generation with embedded images
- `utils/patternImages.ts`: Static image imports for Parcel bundling
- `patterns/index.ts`: Pattern registry with race-specific fallback logic
- `types.ts`: Core types (`Category`, `CharacterOption`)

## Crochet Pattern Notation
Standard abbreviations used throughout patterns:
- **MR6**: Magic Ring with 6 stitches
- **sc**: Single Crochet
- **inc**: Increase (2 sc in same stitch)
- **dec**: Decrease (invisible decrease)
- **FLO/BLO**: Front/Back Loop Only
- **ch**: Chain
- **slst**: Slip Stitch

**Style rule**: Use "loop" (singular), never "loops" in pattern notes.
