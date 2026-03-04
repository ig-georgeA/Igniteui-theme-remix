import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, computed, effect, inject } from '@angular/core';
import { IgxDatePickerComponent } from '@infragistics/igniteui-angular';
import { IgxSimpleComboComponent } from '@infragistics/igniteui-angular/simple-combo';
import { IgxAccordionComponent } from '@infragistics/igniteui-angular/accordion';
import { IGX_EXPANSION_PANEL_DIRECTIVES } from '@infragistics/igniteui-angular/expansion-panel';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IGX_BUTTON_GROUP_DIRECTIVES,
  IGX_CARD_DIRECTIVES,
  IGX_DATE_PICKER_DIRECTIVES,
  IGX_INPUT_GROUP_DIRECTIVES,
  IGX_SIMPLE_COMBO_DIRECTIVES,
  IgxButtonDirective,
  IgxCheckboxComponent,
  IgxIconButtonDirective,
  IgxIconComponent,
  IgxInputGroupType,
  IgxRadioComponent,
  IgxRadioGroupDirective,
  IgxSwitchComponent,
} from '@infragistics/igniteui-angular';
import { BaseTheme, GoogleFont, ThemeMode, ThemeRadius, ThemeSize, ThemeShadow } from '../models/theme.models';
import { GoogleFontsService } from '../services/google-fonts.service';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-theme-window',
  imports: [
    NgClass,
    FormsModule,
    IGX_BUTTON_GROUP_DIRECTIVES,
    IGX_SIMPLE_COMBO_DIRECTIVES,
    IGX_INPUT_GROUP_DIRECTIVES,
    IGX_DATE_PICKER_DIRECTIVES,
    IGX_CARD_DIRECTIVES,
    IgxButtonDirective,
    IgxIconButtonDirective,
    IgxIconComponent,
    IgxSwitchComponent,
    IgxCheckboxComponent,
    IgxRadioComponent,
    IgxRadioGroupDirective,
    IgxAccordionComponent,
    IGX_EXPANSION_PANEL_DIRECTIVES,
  ],
  templateUrl: './theme-window.component.html',
  styleUrls: ['./theme-window.component.scss'],
})
export class ThemeWindowComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('previewContainer') previewContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('previewCombo') previewComboRef?: IgxSimpleComboComponent;
  @ViewChild('previewDatePicker') previewDatePickerRef?: IgxDatePickerComponent;

  themeService = inject(ThemeService);
  googleFontsService = inject(GoogleFontsService);
  private zone = inject(NgZone);

  // Preview data
  previewEmail = '';
  previewChecked = true;
  previewChecked1 = true;
  previewRadioValue = 1;
  previewCountries = [{ name: 'United States' }, { name: 'United Kingdom' }, { name: 'Germany' }, { name: 'France' }, { name: 'Japan' }];

  // Visible fonts in dropdown
  visibleFonts: GoogleFont[] = [];

  // Theme class for preview container
  previewThemeClass = computed(() => {
    const s = this.themeService.state();
    return `preview-${s.baseTheme}-${s.mode}`;
  });

  // Input type for preview pane — always box so the gray-fill applies; theme CSS controls visual differences
  previewInputType = computed((): IgxInputGroupType => 'box');

  // Input theme for preview pane — matches selected base theme so structure (label placement, borders) is correct
  previewInputTheme = computed((): BaseTheme => this.themeService.state().baseTheme);

  // Palette shades for display
  primaryShades = computed(() =>
    this.themeService.generateColorPalette(this.themeService.state().primary, 'primary')
  );

  secondaryShades = computed(() =>
    this.themeService.generateColorPalette(this.themeService.state().secondary, 'secondary')
  );

  grayShades = computed(() =>
    this.themeService.generateColorPalette(this.themeService.state().gray, 'gray')
  );

  // Selected theme label for preview header
  themeLabel = computed(() => {
    const names: Record<BaseTheme, string> = {
      material: 'Material', fluent: 'Fluent', bootstrap: 'Bootstrap', indigo: 'Indigo',
    };
    const s = this.themeService.state();
    return `${names[s.baseTheme]} ${s.mode === 'dark' ? 'Dark' : 'Light'}`;
  });

  // Set of keys whose values differ from the current theme's defaults
  changedKeys = computed(() => {
    const s = this.themeService.state();
    const defaults = this.themeService.getDefaultsForTheme(s.baseTheme, s.mode);
    const changed = new Set<string>();
    if (s.primary !== defaults.primary) changed.add('primary');
    if (s.secondary !== defaults.secondary) changed.add('secondary');
    if (s.gray !== defaults.gray) changed.add('gray');
    if (s.success !== defaults.success) changed.add('success');
    if (s.warn !== defaults.warn) changed.add('warn');
    if (s.error !== defaults.error) changed.add('error');
    if (s.info !== defaults.info) changed.add('info');
    if (s.surface !== defaults.surface) changed.add('surface');
    if (s.size !== null) changed.add('size');
    if (s.radius !== null) changed.add('radius');
    if (s.shadow !== null) changed.add('shadow');
    if (s.font !== 'Open Sans') changed.add('font');
    return changed;
  });

  state = this.themeService.state;

  accordionSizeClass = computed(() => `preview-accordion--${this.themeService.state().size ?? 'medium'}`);

  accordionTitleClass = computed(() => {
    const size = this.themeService.state().size ?? 'medium';
    return size === 'large' ? 'ig-typography__h6' : 'ig-typography__subtitle-1';
  });

  accordionDescClass = computed(() => {
    const size = this.themeService.state().size ?? 'medium';
    return size === 'large' ? 'ig-typography__subtitle-2' : 'ig-typography__body-2';
  });

  private applyEffect = effect(() => {
    const state = this.themeService.state();
    // Set theme on combo/date-picker internal input groups (they don't forward [theme] themselves)
    if (this.previewComboRef?.inputGroup) {
      this.previewComboRef.inputGroup.theme = state.baseTheme as any;
    }
    if ((this.previewDatePickerRef as any)?.inputGroup) {
      (this.previewDatePickerRef as any).inputGroup.theme = state.baseTheme as any;
    }
    this.zone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        if (this.previewContainerRef?.nativeElement) {
          this.themeService.applyPreviewVars(this.previewContainerRef.nativeElement);
        }
      });
    });
  });

  ngOnInit(): void {
    this.visibleFonts = this.googleFontsService.filterFonts('');
    this.googleFontsService.loadFont(this.themeService.state().font);
  }

  ngAfterViewInit(): void {
    if (this.previewContainerRef?.nativeElement) {
      this.themeService.applyPreviewVars(this.previewContainerRef.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.applyEffect.destroy();
  }

  setBaseTheme(baseTheme: BaseTheme): void {
    const current = this.themeService.state();
    const defaults = this.themeService.getDefaultsForTheme(baseTheme, current.mode);
    const resetOptions = current.baseTheme === baseTheme
      ? { size: null, radius: null, shadow: null, font: 'Open Sans' }
      : {};
    this.themeService.updateState({ baseTheme, ...defaults, ...resetOptions });
  }

  setMode(mode: ThemeMode): void {
    const current = this.themeService.state();
    const defaults = this.themeService.getDefaultsForTheme(current.baseTheme, mode);
    this.themeService.applyDarkMode(mode === 'dark');
    this.themeService.updateState({ mode, ...defaults });
  }

  setSize(size: ThemeSize): void {
    const current = this.themeService.state().size;
    this.themeService.updateState({ size: current === size ? null : size });
  }

  setRadius(radius: ThemeRadius): void {
    const current = this.themeService.state().radius;
    this.themeService.updateState({ radius: current === radius ? null : radius });
  }

  setShadow(shadow: ThemeShadow): void {
    const current = this.themeService.state().shadow;
    this.themeService.updateState({ shadow: current === shadow ? null : shadow });
  }

  onColorChange(key: 'primary' | 'secondary' | 'gray' | 'success' | 'warn' | 'error' | 'info' | 'surface', value: string): void {
    const v = value.trim();
    const normalized = v.startsWith('#') ? v : `#${v}`;
    if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
      this.themeService.updateState({ [key]: normalized } as any);
    }
  }

  openColorPicker(pickerEl: HTMLInputElement): void {
    pickerEl.click();
  }

  resetColor(key: 'primary' | 'secondary' | 'gray' | 'success' | 'warn' | 'error' | 'info' | 'surface'): void {
    this.themeService.resetColor(key);
  }

  resetOption(key: 'size' | 'radius' | 'shadow' | 'font'): void {
    const defaults: Record<string, any> = {
      size: null,
      radius: null,
      shadow: null,
      font: 'Open Sans',
    };
    this.themeService.updateState({ [key]: defaults[key] } as any);
  }

  resetAll(): void {
    this.themeService.resetAll();
    this.themeService.applyDarkMode(false);
  }

  onFontSearch(event: { searchText: string }): void {
    this.visibleFonts = this.googleFontsService.filterFonts(event.searchText);
  }

  onFontSelect(event: { newValue: string }): void {
    const fontName = event.newValue;
    if (fontName) {
      this.googleFontsService.loadFont(fontName);
      this.themeService.updateState({ font: fontName });
    }
  }

  onFontHover(font: GoogleFont): void {
    if (font) {
      this.googleFontsService.loadFont(font.family);
    }
  }

  async downloadTheme(): Promise<void> {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    zip.file('theme.scss', this.themeService.generateScssContent());
    zip.file('theme.css', this.themeService.generateCssContent());
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'theme.zip';
    a.click();
    URL.revokeObjectURL(url);
  }
}
