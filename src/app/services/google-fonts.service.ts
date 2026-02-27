import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { GoogleFont } from '../models/theme.models';

const FALLBACK_FONTS: GoogleFont[] = [
  { family: 'Inter' },
  { family: 'Roboto' },
  { family: 'Open Sans' },
  { family: 'Montserrat' },
  { family: 'Lato' },
  { family: 'Poppins' },
  { family: 'Source Sans 3' },
  { family: 'Nunito' },
  { family: 'Raleway' },
  { family: 'Titillium Web' },
  { family: 'PT Sans' },
  { family: 'Ubuntu' },
  { family: 'Playfair Display' },
  { family: 'Merriweather' },
  { family: 'Noto Sans' },
  { family: 'Work Sans' },
  { family: 'Quicksand' },
  { family: 'Josefin Sans' },
  { family: 'Fira Sans' },
  { family: 'Mulish' },
];

@Injectable({ providedIn: 'root' })
export class GoogleFontsService {
  private http = inject(HttpClient);
  private allFonts: GoogleFont[] = [];
  private loadedFonts = new Set<string>();

  readonly fonts$ = new BehaviorSubject<GoogleFont[]>(FALLBACK_FONTS.slice(0, 30));

  constructor() {
    this.fetchFonts();
  }

  private fetchFonts(): void {
    const key = environment.googleFontsApiKey;
    if (!key) {
      this.allFonts = FALLBACK_FONTS;
      return;
    }

    const url = `https://www.googleapis.com/webfonts/v1/webfonts?sort=popularity&key=${key}`;
    this.http.get<{ items: GoogleFont[] }>(url)
      .pipe(catchError(() => of({ items: FALLBACK_FONTS })))
      .subscribe(response => {
        this.allFonts = response.items ?? FALLBACK_FONTS;
        this.fonts$.next(this.allFonts.slice(0, 30));
      });
  }

  filterFonts(query: string): GoogleFont[] {
    const source = this.allFonts.length > 0 ? this.allFonts : FALLBACK_FONTS;
    if (!query?.trim()) {
      return source.slice(0, 30);
    }
    const q = query.toLowerCase();
    return source.filter(f => f.family.toLowerCase().includes(q)).slice(0, 30);
  }

  loadFont(family: string): void {
    if (!family || this.loadedFonts.has(family)) return;
    this.loadedFonts.add(family);
    const encoded = encodeURIComponent(family).replace(/%20/g, '+');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;700&display=swap`;
    document.head.appendChild(link);
  }
}
