import { Injectable, signal } from '@angular/core';
import { BaseTheme, PaletteShade, ThemeMode, ThemeState } from '../models/theme.models';

const SHADE_KEYS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] as const;

const SHADE_MULTIPLIERS: Record<string, { s: number; l: number }> = {
  '50':  { s: 1.23,  l: 1.78 },
  '100': { s: 0.8,   l: 1.66 },
  '200': { s: 0.64,  l: 1.43 },
  '300': { s: 0.73,  l: 1.19 },
  '400': { s: 0.875, l: 1.08 },
  '500': { s: 1,     l: 1    },
  '600': { s: 1.26,  l: 0.89 },
  '700': { s: 1.26,  l: 0.81 },
  '800': { s: 1.26,  l: 0.73 },
  '900': { s: 1.26,  l: 0.64 },
};

interface ThemeDefaults {
  primary: string;
  secondary: string;
  gray: string;
  surface: string;
  success: string;
  warn: string;
  error: string;
  info: string;
}

const THEME_DEFAULTS: Record<string, ThemeDefaults> = {
  'material-light':  { primary: '#0099ff', secondary: '#df1b74', gray: '#9e9e9e', surface: '#ffffff', success: '#4eb862', warn: '#faa419', error: '#ff134a', info: '#1377d5' },
  'material-dark':   { primary: '#0099ff', secondary: '#df1b74', gray: '#bcbcbc', surface: '#222222', success: '#4eb862', warn: '#faa419', error: '#ff134a', info: '#1377d5' },
  'fluent-light':    { primary: '#0078d4', secondary: '#2b88d8', gray: '#9e9e9e', surface: '#ffffff', success: '#107c10', warn: '#797673', error: '#a80000', info: '#1377d5' },
  'fluent-dark':     { primary: '#0078d4', secondary: '#2b88d8', gray: '#bcbcbc', surface: '#1b1b1b', success: '#107c10', warn: '#797673', error: '#a80000', info: '#1377d5' },
  'bootstrap-light': { primary: '#0d6efd', secondary: '#6c757d', gray: '#949ea9', surface: '#f8f9fa', success: '#198754', warn: '#ffc107', error: '#dc3545', info: '#0dcaf0' },
  'bootstrap-dark':  { primary: '#0d6efd', secondary: '#6c757d', gray: '#b6bdc4', surface: '#212529', success: '#198754', warn: '#ffc107', error: '#dc3545', info: '#0dcaf0' },
  'indigo-light':    { primary: '#3f51b5', secondary: '#3f51b5', gray: '#9a9da2', surface: '#f8f8fa', success: '#689f38', warn: '#f56b1d', error: '#cf1a2b', info: '#9c27b0' },
  'indigo-dark':     { primary: '#3f51b5', secondary: '#3f51b5', gray: '#c3c4c7', surface: '#1e1f24', success: '#689f38', warn: '#f56b1d', error: '#cf1a2b', info: '#9c27b0' },
};

const MATERIAL_DEFAULTS = THEME_DEFAULTS['material-light'];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  state = signal<ThemeState>({
    baseTheme: 'material',
    mode: 'light',
    size: null,
    radius: null,
    shadow: null,
    font: 'Open Sans',
    ...MATERIAL_DEFAULTS,
  });



  getDefaultsForTheme(baseTheme: BaseTheme, mode: ThemeMode): ThemeDefaults {
    return THEME_DEFAULTS[`${baseTheme}-${mode}`] ?? MATERIAL_DEFAULTS;
  }

  updateState(partial: Partial<ThemeState>): void {
    this.state.update(s => ({ ...s, ...partial }));
  }

  resetColor(key: keyof ThemeDefaults): void {
    const s = this.state();
    const defaults = this.getDefaultsForTheme(s.baseTheme, s.mode);
    this.state.update(st => ({ ...st, [key]: defaults[key] }));
  }

  resetAll(): void {
    const s = this.state();
    const defaults = this.getDefaultsForTheme(s.baseTheme, 'light');
    this.state.update(st => ({
      ...st,
      mode: 'light',
      size: null,
      radius: null,
      shadow: null,
      font: 'Open Sans',
      ...defaults,
    }));
  }

  applyDarkMode(dark: boolean): void {
    document.documentElement.classList.toggle('dark-mode', dark);
  }

  applyPreviewVars(el: HTMLElement): void {
    const s = this.state();

    const colorVars: Record<string, string> = {
      '--ig-primary-500': s.primary,
      '--ig-secondary-500': s.secondary,
      '--ig-gray-500': s.gray,
      '--ig-success-500': s.success,
      '--ig-warn-500': s.warn,
      '--ig-error-500': s.error,
      '--ig-info-500': s.info,
      '--ig-surface-500': s.surface,
    };

    const sizeMap = { small: '1', medium: '2', large: '3' } as const;
    const radiusMap = { square: '0', rounded: '0.5', circle: '1' } as const;
    const elevationMap = { elevated: '1', flat: '0' } as const;

    for (const [prop, value] of Object.entries(colorVars)) {
      el.style.setProperty(prop, value);
    }

    // Only override when explicitly set; null = inherit from compiled theme CSS
    if (s.size !== null) el.style.setProperty('--ig-size', sizeMap[s.size]);
    else el.style.removeProperty('--ig-size');

    if (s.radius !== null) el.style.setProperty('--ig-radius-factor', radiusMap[s.radius]);
    else el.style.removeProperty('--ig-radius-factor');

    if (s.shadow !== null) el.style.setProperty('--ig-elevation-factor', elevationMap[s.shadow]);
    else el.style.removeProperty('--ig-elevation-factor');

    if (s.font) {
      el.style.setProperty('--ig-font-family', `"${s.font}", sans-serif`);
    }
  }

  generateColorPalette(hex: string, colorName: string): PaletteShade[] {
    const normalized = this.normalizeHex(hex);
    if (!normalized) return [];
    const { h, s, l } = this.hexToHsl(normalized);

    return SHADE_KEYS.map(shade => {
      let shadeHex: string;
      if (shade === '500') {
        shadeHex = normalized;
      } else {
        const m = SHADE_MULTIPLIERS[shade];
        const newS = Math.min(100, Math.max(0, s * m.s));
        const newL = Math.min(100, Math.max(0, l * m.l));
        shadeHex = this.hslToHex(h, newS, newL);
      }
      return {
        shade,
        hex: shadeHex,
        cssVar: `--ig-${colorName}-${shade}`,
        contrastColor: this.wcagContrastColor(shadeHex),
      };
    });
  }

  // WCAG relative luminance — matches Ignite UI's Sass contrast-color() function.
  // Returns #ffffff for dark backgrounds, #000000 for light ones.
  private wcagContrastColor(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const lin = (c: number) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    return L > 0.179 ? '#000000' : '#ffffff';
  }

  generateScssContent(): string {
    const s = this.state();
    const schemaMap: Record<string, string> = {
      'material-light':  '$light-material-schema',
      'material-dark':   '$dark-material-schema',
      'fluent-light':    '$light-fluent-schema',
      'fluent-dark':     '$dark-fluent-schema',
      'bootstrap-light': '$light-bootstrap-schema',
      'bootstrap-dark':  '$dark-bootstrap-schema',
      'indigo-light':    '$light-indigo-schema',
      'indigo-dark':     '$dark-indigo-schema',
    };
    const typescaleMap: Record<string, string> = {
      material:  '$material-type-scale',
      fluent:    '$fluent-type-scale',
      bootstrap: '$bootstrap-type-scale',
      indigo:    '$indigo-type-scale',
    };
    const schema = schemaMap[`${s.baseTheme}-${s.mode}`] ?? '$light-material-schema';
    const typescale = typescaleMap[s.baseTheme] ?? '$material-type-scale';

    return `@use "@infragistics/igniteui-angular/theming" as *;

$custom-palette: palette(
  $primary: ${s.primary},
  $secondary: ${s.secondary},
  $gray: ${s.gray},
  $surface: ${s.surface},
  $success: ${s.success},
  $warn: ${s.warn},
  $error: ${s.error},
  $info: ${s.info},
);

@include core();
@include typography(
  $font-family: "${s.font}",
  $type-scale: ${typescale}
);
@include theme(
  $palette: $custom-palette,
  $schema: ${schema},
${s.radius !== null ? `  $roundness: ${s.radius === 'square' ? '0' : s.radius === 'circle' ? '1' : '0.5'},\n` : ''}${s.shadow !== null ? `  $elevation: ${s.shadow === 'flat' ? 'false' : 'true'},\n` : ''});
`;
  }

  generateCssContent(): string {
    const s = this.state();
    const sizeMap = { small: '1', medium: '2', large: '3' } as const;
    const radiusMap = { square: '0', rounded: '0.5', circle: '1' } as const;
    const elevationMap = { elevated: '1', flat: '0' } as const;

    const primaryPalette = this.generateColorPalette(s.primary, 'primary');
    const secondaryPalette = this.generateColorPalette(s.secondary, 'secondary');
    const grayPalette = this.generateColorPalette(s.gray, 'gray');

    const paletteVars = [...primaryPalette, ...secondaryPalette, ...grayPalette]
      .map(p => `  ${p.cssVar}: ${p.hex};`)
      .join('\n');

    const layoutVars = [
      s.size   !== null ? `  --ig-size: ${sizeMap[s.size]};`            : null,
      s.radius !== null ? `  --ig-radius-factor: ${radiusMap[s.radius]};` : null,
      s.shadow !== null ? `  --ig-elevation-factor: ${elevationMap[s.shadow]};` : null,
    ].filter(Boolean).join('\n');

    return `:root {
${paletteVars}
  --ig-success-500: ${s.success};
  --ig-warn-500: ${s.warn};
  --ig-error-500: ${s.error};
  --ig-info-500: ${s.info};
  --ig-surface-500: ${s.surface};
${layoutVars ? layoutVars + '\n' : ''}  font-family: "${s.font}", sans-serif;
}
`;
  }

  private normalizeHex(hex: string): string | null {
    if (!hex) return null;
    const cleaned = hex.trim().replace(/^#/, '');
    if (cleaned.length === 3) {
      const expanded = cleaned.split('').map(c => c + c).join('');
      return `#${expanded}`;
    }
    if (cleaned.length === 6 && /^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return `#${cleaned}`;
    }
    return null;
  }

  private hexToHsl(hex: string): { h: number; s: number; l: number } {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  }

  private hslToHex(h: number, s: number, l: number): string {
    h = h / 360;
    s = s / 100;
    l = l / 100;

    let r: number, g: number, b: number;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number): number => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }

    const toHex = (x: number): string => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
}
