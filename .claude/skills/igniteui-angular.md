# Ignite UI Angular — Implementation Skill

## Step 1: Pre-flight MCP queries (run before writing any code)

Query `igniteui-theming-mcp` for:
- Inputs, event shapes, and DI tokens for every `igx-*` component you plan to use
- `read_resource` with `uri: "theming://presets/palettes"` — returns all theme
  color defaults (primary, secondary, surface, success, warn, error, info) for
  all 8 variants (material/fluent/bootstrap/indigo × light/dark) as structured JSON.
  Use these values directly as the `THEME_DEFAULTS` constant in `ThemeService`.
  Do NOT hardcode palette defaults — get them from the MCP at session start.

Query `Context7` for anything not covered by the theming MCP.

---

## Step 2: Project setup

- Add `jszip` to `package.json`
- Add `provideHttpClient()` to `app.config.ts`
- Google Fonts API key: `src/environments/environment.ts` → `googleFontsApiKey`
  Fall back to a hardcoded list of 20 popular fonts when key is absent or empty

---

## Step 3: Theming architecture

The app shell uses one base theme (e.g. Fluent Light) compiled at build time:
```scss
@include core();
@include typography($font-family: "Open Sans", $type-scale: $fluent-type-scale);
@include theme($palette: $light-fluent-word-palette, $schema: $light-fluent-schema);

:root.dark-mode {
  @include theme($palette: $dark-fluent-word-palette, $schema: $dark-fluent-schema);
}
```

The preview pane uses **scoped CSS classes**: `.preview-{baseTheme}-{mode}`
applied via `[ngClass]="previewThemeClass()"` on the preview container element.

Each preview class needs **both mixins** — `typography()` scopes type-scale vars,
`theme()` scopes palette vars. Both are required per class:
```scss
.preview-material-light {
  @include typography($font-family: "Open Sans", $type-scale: $material-type-scale);
  @include theme($palette: $light-material-palette, $schema: $light-material-schema);
}
// repeat for all 8 variants
```

Runtime overrides (colors, size, font) are **inline CSS custom properties** set
directly on the preview container element via `el.style.setProperty()`.
These override the compiled class vars through the cascade.

Dark mode: toggle class `dark-mode` on `document.documentElement`.

Preview pane background: `var(--ig-gray-100)` — the `ig-` prefix is required.

---

## Step 4: CSS custom properties

```
--ig-primary-500, --ig-secondary-500
--ig-success-500, --ig-warn-500, --ig-error-500, --ig-info-500, --ig-surface-500
--ig-size:            small=1   medium=2   large=3
--ig-radius-factor:   square=0  rounded=0.5  circle=1
--ig-elevation-factor: elevated=1  flat=0
--ig-font-family:     "<family>", sans-serif
```

Shades 50–900 are auto-computed by the browser via CSS Relative Color Syntax
from the `-500` value — **only set `-500` at runtime**.

---

## Step 5: Component-specific gotchas

### `igx-input-group` — two independent inputs (most common mistake)

`[type]` — controls fill style: `'box' | 'line' | 'border' | 'search'`
- Always use `'box'` in preview inputs
- **Must be typed as `IgxInputGroupType`** (import explicitly from
  `@infragistics/igniteui-angular`) — `computed(() => 'box')` infers `string`
  and fails TypeScript compilation

`[theme]` — controls DOM structure: `'material' | 'fluent' | 'bootstrap' | 'indigo'`
- Determines whether the label floats inside a notch (material) or sits above the box
- **Always bind both `[type]` and `[theme]`** on preview input groups
- Bind `[theme]="previewInputTheme()"` where `previewInputTheme` returns `state().baseTheme`

### `igx-simple-combo`

- Import `IgxSimpleComboComponent` from **`@infragistics/igniteui-angular/simple-combo`**
  (sub-entry — not in the main package entry, TypeScript will error otherwise)
- `selectionChanging` event: use **`event.newValue`** (a string when `valueKey` is set),
  **not** `event.added[0]` (that's for multi-select combo)
- Does **not** forward `[theme]` to its internal `igx-input-group`
  → Add `#previewCombo` template ref, `@ViewChild('previewCombo') previewComboRef`
  → Set `.inputGroup.theme` directly in `effect()` — `.inputGroup` is **public**

### `igx-date-picker`

- Its `type` getter has **no `'box'` fallback** (unlike combo which defaults to box)
  → Without `[type]` binding it passes `undefined` → `igx-input-group` defaults to `'line'` (no fill)
  → **Always bind `[type]="previewInputType()"`** explicitly
- Does **not** forward `[theme]` internally
  → Add `#previewDatePicker` template ref, `@ViewChild('previewDatePicker') previewDatePickerRef`
  → Set theme via `(this.previewDatePickerRef as any).inputGroup.theme` — `.inputGroup` is **protected**

### `IGX_TOOLTIP_DIRECTIVES`

Import from `@infragistics/igniteui-angular/directives` — not the main entry.

---

## Step 6: Reactive preview effect pattern

```typescript
private applyEffect = effect(() => {
  const state = this.themeService.state(); // reactive dependency

  // Set theme on combo/date-picker — runs inside Angular zone, triggers change detection
  if (this.previewComboRef?.inputGroup) {
    this.previewComboRef.inputGroup.theme = state.baseTheme as any;
  }
  if ((this.previewDatePickerRef as any)?.inputGroup) {
    (this.previewDatePickerRef as any).inputGroup.theme = state.baseTheme as any;
  }

  // Apply CSS vars — DOM mutation only, no change detection needed, run outside zone
  this.zone.runOutsideAngular(() => {
    requestAnimationFrame(() => {
      if (this.previewContainerRef?.nativeElement) {
        this.themeService.applyPreviewVars(this.previewContainerRef.nativeElement);
      }
    });
  });
});
```

Also call `applyPreviewVars()` once in `ngAfterViewInit()` for the initial render.
Call `effect.destroy()` in `ngOnDestroy()`.

---

## Step 7: CSS tooltip on palette swatches (pure CSS, no library)

```html
<div [attr.data-tip-var]="shade.cssVar" [attr.data-tip-hex]="shade.hex"></div>
```

```scss
.palette-swatch {
  position: relative;
  &::after {
    content: attr(data-tip-var) '\A' attr(data-tip-hex);
    white-space: pre;
    // position, background, padding as needed
  }
}
```

---

## Step 8: Font combo — lazy loading pattern

```typescript
// On item hover — preload the font so the preview renders immediately on select
onFontHover(font: GoogleFont): void {
  if (font) this.googleFontsService.loadFont(font.family);
}

// On selection — newValue is a string because valueKey="family" is set
onFontSelect(event: { newValue: string }): void {
  if (event.newValue) {
    this.googleFontsService.loadFont(event.newValue);
    this.themeService.updateState({ font: event.newValue });
  }
}
```

`loadFont` injects `<link rel="stylesheet">` once per family, tracked in a `Set`.
