# Raw Assets

Place your original, unoptimized images here. The build process will automatically optimize and copy them to `src/assets/`.

## Directory Structure

```
assets-raw/
├── previews/               # Character preview images
│   ├── human_bald_full_beard_mail_boots_sword_shield_none.png
│   └── ...
├── pattern-steps/          # Step-by-step instruction images
│   ├── human_torso_mail.jpg
│   └── ...
└── misc/                   # Other assets (backgrounds, fonts, etc.)
```

## Naming Convention

**Preview images**: Use the format `{race}_{hair}_{facial}_{torso}_{legs}_{leftarm}_{rightarm}_{accessories}_preview.{ext}`
- Example: `human_bald_full_beard_mail_boots_sword_shield_none_preview.png`
- These will be converted to WebP at 800px width

**Pattern step images**: Use descriptive names
- Example: `human_torso_mail.jpg`, `elf_plate.jpg`
- These will be optimized as JPEG at 1200px width

## Processing

Run `npm run process-assets` to optimize all images. The script will:
- Resize images appropriately (800px for previews, 1200px for pattern steps)
- Convert previews to WebP for better compression
- Only process changed files (incremental builds)
- Show file size reduction

## Tips

- Keep originals here for future edits
- Use PNG for images with transparency
- Use JPEG for photos/complex images
- The script preserves aspect ratios
