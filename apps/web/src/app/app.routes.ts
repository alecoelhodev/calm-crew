import { Routes } from '@angular/router';
import { childOnlyGuard, parentOnlyGuard } from './core/child-mode/child-mode.guard';
import { SosPage } from './features/sos/sos-page';

// While child mode is on, every route outside /nino redirects there (R1-06).
export const routes: Routes = [
  // Eager so the home-screen SOS shortcut opens without loading another chunk.
  { path: 'sos', component: SosPage, canActivate: [parentOnlyGuard] },
  // ngDevMode is a build-time constant, so production builds drop this route and its chunk.
  ...(typeof ngDevMode !== 'undefined' && ngDevMode
    ? [
        {
          path: 'dev/kiko',
          canActivate: [parentOnlyGuard],
          loadComponent: () => import('./dev/kiko/kiko-dev').then((m) => m.KikoDev),
        },
      ]
    : []),
  {
    path: 'nino',
    canActivate: [childOnlyGuard],
    loadComponent: () => import('./features/child/child-home').then((m) => m.ChildHome),
  },
  {
    path: 'nino/temporizador',
    canActivate: [childOnlyGuard],
    loadComponent: () => import('./features/child/child-timer').then((m) => m.ChildTimer),
  },
  {
    path: 'nino/repite',
    canActivate: [childOnlyGuard],
    loadComponent: () => import('./features/child/say-it').then((m) => m.SayIt),
  },
  {
    path: 'nino/salir',
    canActivate: [childOnlyGuard],
    loadComponent: () => import('./features/child/child-exit').then((m) => m.ChildExit),
  },
  {
    path: 'musica',
    canActivate: [parentOnlyGuard],
    loadComponent: () => import('./features/music/music').then((m) => m.Music),
  },
  {
    path: 'musica/anadir',
    canActivate: [parentOnlyGuard],
    loadComponent: () => import('./features/music/add-track/add-track').then((m) => m.AddTrack),
  },
  {
    path: 'temporizador',
    canActivate: [parentOnlyGuard],
    loadComponent: () => import('./features/timer/song-timer-setup').then((m) => m.SongTimerSetup),
  },
  {
    path: 'pin',
    canActivate: [parentOnlyGuard],
    loadComponent: () => import('./features/settings/pin-setup/pin-setup').then((m) => m.PinSetup),
  },
  {
    path: 'copia-seguridad',
    canActivate: [parentOnlyGuard],
    loadComponent: () => import('./features/backup/backup-page').then((m) => m.BackupPage),
  },
  {
    path: '',
    canActivate: [parentOnlyGuard],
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
