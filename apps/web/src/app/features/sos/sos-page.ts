import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { SosFlow } from './sos-flow';
import { SosBreathe } from './steps/sos-breathe';
import { SosEnergy } from './steps/sos-energy';
import { SosMusic } from './steps/sos-music';
import { SosSafety } from './steps/sos-safety';

const SOS_HEAD_LINKS: Record<string, string> = {
  manifest: 'sos.webmanifest',
  'apple-touch-icon': 'icons/sos-192.png',
};

/**
 * SOS (eager route for speed): breathe → safety → energy → music, 3 taps to music.
 * `?ensayo` runs the same flow as a rehearsal. While open, the manifest and touch icon point
 * at /sos so "Add to Home Screen" from here makes an SOS icon on iPhone.
 */
@Component({
  selector: 'calm-sos-page',
  imports: [TranslocoPipe, SosBreathe, SosSafety, SosEnergy, SosMusic],
  providers: [SosFlow],
  template: `
    @if (flow.rehearsal()) {
      <p class="rehearsal" role="status">{{ 'sos.rehearsal' | transloco }}</p>
    }
    @switch (flow.step()) {
      @case ('breathe') {
        <calm-sos-breathe (leave)="leave()" />
      }
      @case ('safety') {
        <calm-sos-safety />
      }
      @case ('energy') {
        <calm-sos-energy />
      }
      @case ('music') {
        <calm-sos-music (done)="leave()" />
      }
    }
  `,
  styleUrl: './sos-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosPage implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  protected readonly flow = inject(SosFlow);
  private readonly previous = new Map<HTMLLinkElement, string>();

  constructor() {
    this.flow.rehearsal.set(inject(ActivatedRoute).snapshot.queryParamMap.has('ensayo'));
  }

  ngOnInit(): void {
    for (const [rel, href] of Object.entries(SOS_HEAD_LINKS)) {
      const link = this.document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) continue;
      this.previous.set(link, link.getAttribute('href') ?? '');
      link.setAttribute('href', href);
    }
  }

  ngOnDestroy(): void {
    this.flow.end();
    this.previous.forEach((href, link) => link.setAttribute('href', href));
  }

  /** Close or "Ya estamos en calma". Reconecta (R4-01) replaces home later. */
  protected leave(): void {
    void this.router.navigateByUrl('/');
  }
}
