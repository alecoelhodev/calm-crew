import { Routes } from '@angular/router';
import { SosPage } from './features/sos/sos-page';

export const routes: Routes = [
  // Eager so the home-screen SOS shortcut opens without loading another chunk.
  { path: 'sos', component: SosPage },
  // ngDevMode is a build-time constant, so production builds drop this route and its chunk.
  ...(typeof ngDevMode !== 'undefined' && ngDevMode
    ? [
        {
          path: 'dev/kiko',
          loadComponent: () => import('./dev/kiko/kiko-dev').then((m) => m.KikoDev),
        },
      ]
    : []),
  {
    path: 'nino',
    loadComponent: () => import('./features/child/child-home').then((m) => m.ChildHome),
  },
  {
    path: '',
    loadComponent: () => import('./layout/parent-shell/parent-shell').then((m) => m.ParentShell),
    children: [
      { path: '', loadComponent: () => import('./features/prepare/home/home').then((m) => m.Home) },
      {
        path: 'reconecta',
        loadComponent: () => import('./features/reconnect/reconnect').then((m) => m.Reconnect),
      },
      {
        path: 'ajustes',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
      },
      {
        path: '**',
        loadComponent: () => import('./shared/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
    ],
  },
];
