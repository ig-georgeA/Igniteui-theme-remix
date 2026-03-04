export type BaseTheme = 'material' | 'fluent' | 'bootstrap' | 'indigo';
export type ThemeMode = 'light' | 'dark';
export type ThemeSize = 'small' | 'medium' | 'large';
export type ThemeRadius = 'square' | 'rounded' | 'circle';
export type ThemeShadow = 'elevated' | 'flat';

export interface ThemeState {
  baseTheme: BaseTheme;
  mode: ThemeMode;
  size: ThemeSize | null;
  radius: ThemeRadius | null;
  shadow: ThemeShadow | null;
  font: string;
  primary: string;
  secondary: string;
  gray: string;
  success: string;
  warn: string;
  error: string;
  info: string;
  surface: string;
}

export interface PaletteShade {
  shade: string;
  hex: string;
  cssVar: string;
  contrastColor: string;
}

export interface GoogleFont {
  family: string;
  variants?: string[];
  category?: string;
}
