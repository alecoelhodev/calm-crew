import { Routes } from '@angular/router';

export const routes: Routes = [
  // Temporary R1-03 gate page; remove after the decision in docs/adr/0002-ios-audio.md.
  {
    path: 'audio-check',
    loadComponent: () => import('./dev/audio-check/audio-check').then((m) => m.AudioCheck),
  },
];
