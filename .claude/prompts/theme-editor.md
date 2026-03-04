# Ignite UI Angular Theme Editor

Build an Ignite UI Angular theme editor. The app is Angular 21 standalone.
The project scaffold already exists — implement all functionality below.

## Layout

Two-pane layout: left pane is configuration controls, right pane is a live preview.

## Left Pane — Configuration Controls

All controls update the preview instantly with no save step.

**Base Theme** (button group): Material | Fluent | Bootstrap | Indigo
Switching base theme resets ALL colors and options to that theme's defaults.

**Mode** (button group): Light | Dark
Switching mode toggles `dark-mode` on `document.documentElement` and resets
colors to the dark/light defaults for the current base theme.

**Size** (toggleable button group): Small | Medium | Large
Clicking the active option resets to Medium.

**Radius** (toggleable button group with icons): Square | Rounded | Circle
Clicking the active option resets to Rounded.

**Shadow** (toggleable button group): Elevated | Flat
Clicking the active option resets to Elevated.

**Font** (searchable combo): Top 30 Google Fonts by popularity, filtered client-side.
Each item renders in its own font-family. Selecting a font lazily loads it via
`<link>` injection and applies it to the preview. Falls back to a hardcoded list
of 20 popular fonts when no Google Fonts API key is configured.

**Primary color**: hex text input + hidden `<input type="color">` color picker.
Clicking the input group opens the native picker. Shows a row of 10 palette
swatches (shades 50–900) computed from the chosen hex. Shade 500 is highlighted.
Each swatch shows a CSS tooltip on hover with the CSS var name and hex value.

**Secondary color**: same as Primary.

**Semantic colors** (grid layout): Success | Warn | Error | Info | Surface
Each has the same text input + hidden color picker, but no swatch row.

Every control except Base Theme and Mode has a reset icon button next to its label.
The button is visually active only when the value differs from the current theme's
defaults. Clicking it resets that individual value.

**Footer buttons**:
- Reset — resets all values to current base theme defaults
- Download theme — generates a ZIP containing:
  - `theme.scss` — full Sass using `@use`, `palette()`, `@include core()`,
    `@include typography()`, `@include theme()` with all current values
  - `theme.css` — plain CSS `:root` block with all `--ig-*` custom properties
    and full primary/secondary palette shades 50–900

## Right Pane — Live Preview

Header shows "Preview (Material Light)" etc. reflecting the current selection.

Sample UI that re-themes instantly:
- `igx-card` with image, title, subtitle, body text, and action buttons
  (contained Add, outlined Share, flat icon-only copy)
- Email `igx-input-group` with floating label and email validation hint
- Country `igx-simple-combo`
- `igx-date-picker`
- `igx-switch`, `igx-checkbox`, `igx-radio` in a horizontal row

## Technical Stack

- Angular 21 standalone, signals: `signal()`, `computed()`, `effect()`
- Ignite UI Angular — Sass theming + runtime CSS custom property overrides
- Google Fonts API (key in `src/environments/environment.ts` as `googleFontsApiKey`)
- `jszip` (lazy import via dynamic `import()`) for ZIP download
- `provideHttpClient()` in `app.config.ts`

## Palette Shade Generation

Convert hex → HSL, apply per-shade multipliers to S and L, convert back to hex.
Shade 500 = input hex unchanged. Clamp S and L to [0, 100].

Multipliers (saturation, lightness):
- 50: (1.23, 1.78) · 100: (0.80, 1.66) · 200: (0.64, 1.43) · 300: (0.73, 1.19)
- 400: (0.875, 1.08) · 600: (1.26, 0.89) · 700: (1.26, 0.81)
- 800: (1.26, 0.73) · 900: (1.26, 0.64)

---

/igniteui-angular
