import { Routes } from '@angular/router';

import { PageNotFoundComponent } from './error-routing/not-found/not-found.component';
import { UncaughtErrorComponent } from './error-routing/error/uncaught-error.component';
import { ThemeWindowComponent } from './theme-window/theme-window.component';

export const routes: Routes = [
  { path: '', redirectTo: 'theme-window', pathMatch: 'full' },
  { path: 'error', component: UncaughtErrorComponent },
  { path: 'theme-window', component: ThemeWindowComponent, data: { text: 'Theme-Window' } },
  { path: '**', component: PageNotFoundComponent } // must always be last
];
