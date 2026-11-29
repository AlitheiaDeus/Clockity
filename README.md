# Clockity 5

> **Lean, zero-idle ambient digital clock with minute-boundary sleep, Eco Governor, and modular Texture Packs in pure vanilla HTML5/CSS3/JS.**

<p align="center">
  <img src="docs/images/clockity_matrix_preview.jpg" alt="Clockity Matrix Rain Ambient Display" width="100%" />
</p>

---

## Highlights

- **Zero-Idle Architecture**: Standard digital mode (HH:MM) calculates exact remaining milliseconds to the upcoming `:00` minute mark and enters deep sleep (`0.00%` CPU).
- **Eco Power Governor**: Instantly silences all high-rate consumers (animations, sub-seconds, blurs) via shortcut `E` or the bottom-right HUD badge (`0.016 Hz`).
- **Low-Overhead Side-Panel Display**: Ambient background canvas loops are calibrated to a gentle, battery-conscious ~15 FPS.
- **CRT Phosphor Co-Rasterizer**: 240p offscreen canvas buffer where television raster lines, scanline shadow masks, and RF snow occupy the exact same TVL pixel space.
- **Burn-In & Image Retention Safety**: Anti-Burn drift mode (`Anti-Burn Drift` / periodic pixel shift), diffuse vanishing point, and dark mode black level blanker (`B`).
- **Palette Independence**: Decoupled Foreground (`clockColor`, `dateColor`) and Background Accent (`bgColor`, `bgAccentColor`).
- **Zero Dependencies**: Pure HTML5, CSS3, and modern JavaScript. No build step, no npm, no Tailwind bloat.

---

## Clock Modes

1. **Digital Mode**: Fixed-width zero-jitter digit slots, OpenType slashed zeros (`Ø`), optional seconds (`:SS`), milliseconds (`.ms`), and blinking colon.
2. **12h Analog Dial**: Clean mechanical radial sweep with illuminated hour and minute hands.
3. **24h Military Dial**: Full 24-hour single-revolution dial.
4. **Progress Bars**: Visual metric breakdown of day elapsed, hour elapsed, minute elapsed, and second elapsed.
5. **Sand Timer (Hourglass)**: Continuous particle physics hourglass simulator with minute sand-settling dynamics.
6. **Binary BCD**: 8421 Binary Coded Decimal grid for horology enthusiasts.

---

## Procedural Ambient Backgrounds & Texture Packs

### Built-In Lean Core (Works Standalone via `file://`)
- **Pure Solid**: 0 Hz deep sleep (0 bytes of GPU RAM).
- **Aurora Silk**: Soft ambient glow in your background accent palette.
- **Starfield**: 3D warp perspective stars shimmering in background accent.
- **Cyber Grid**: Retro-futuristic perspective synth grid with off-screen vanishing point and data pulses.
- **Fireflies**: Gentle wandering bioluminescent motes.

### Optional Texture Packs (`./packs/` — Loaded via `python serve.py`)
- **CRT Static** (`packs/crt-static.js`): 240p co-rasterized RF snow with authentic fisheye barrel scanlines and glass bezel.
- **Matrix Rain & C-Matrix** (`packs/matrix-rain.js`): 3D parallax cyberspace streams and authentic discrete terminal cmatrix.
- **Elemental** (`packs/elemental.js`): Time of Day sky, 3D parallax Ember Fire, and 2D shallow-water ripple physics.
- **Retro Arcade** (`packs/retro-arcade.js`): Pixel Rain, geometric Lasers, and drifting Tetriminos.

---

## Quickstart

Clockity 5 works in two modes depending on how you launch it:

### 1. Standalone (Zero Setup)
Double-click `Clockity5.html` or open it directly in Chrome, Firefox, Safari, or Edge. You get the full zero-idle clock and all built-in lean backgrounds with zero server required.

### 2. Full Experience with Texture Packs (Recommended)
Run the included port-0 launcher (automatically picks a free port and opens your browser):
```bash
python serve.py
```
To add or remove Texture Packs, edit `packs/manifest.json` or drop your own `.js` pack using `window.ClockityPacks.registerBackground(...)`.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| <kbd>C</kbd> | Open / Close Customization Studio Drawer |
| <kbd>B</kbd> | Panel De-Energizer / Blank Screen (Rest pixels) |
| <kbd>E</kbd> | Eco Power Governor (Enforce minute-sync 0.016 Hz sleep) |
| <kbd>F</kbd> | Fullscreen Toggle |
| <kbd>T</kbd> | Cycle Color Themes |
| <kbd>1</kbd> – <kbd>6</kbd> | Switch Clock Mode (Digital, Analog12, Analog24, Progress, Sand, Binary) |
| <kbd>+</kbd> / <kbd>-</kbd> | Zoom In / Out |
| <kbd>0</kbd> | Reset Zoom to 200% Default |
| <kbd>H</kbd> | Toggle 12-Hour / 24-Hour Format |
| <kbd>M</kbd> | Toggle Hourly Acoustic Chime (Bell / Digital) |
| <kbd>?</kbd> | Open Shortcuts HUD |
| <kbd>Esc</kbd> | Close active drawer / modal |

---

## License

MIT License. Free for personal, commercial, and embedded display usage.
