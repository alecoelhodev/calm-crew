import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../shared/icon/icon';

const SOS_HEAD_LINKS: Record<string, string> = {
  manifest: 'sos.webmanifest',
  'apple-touch-icon': 'icons/sos-192.png',
};

/**
 * SOS entry (eager route for speed). R1-04 ships the safety step only; the full flow is R1-09.
 * While open, the manifest and touch icon point at /sos so "Add to Home Screen" from here makes
 * an SOS icon on iPhone, where manifest shortcuts aren't supported.
 */
@Component({
  selector: 'calm-sos-page',
  imports: [RouterLink, TranslocoPipe, Icon],
  templateUrl: './sos-page.html',
  styleUrl: './sos-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosPage implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly previous = new Map<HTMLLinkElement, string>();

  ngOnInit(): void {
    for (const [rel, href] of Object.entries(SOS_HEAD_LINKS)) {
      const link = this.document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) continue;
      this.previous.set(link, link.getAttribute('href') ?? '');
      link.setAttribute('href', href);
    }
  }

  ngOnDestroy(): void {
    this.previous.forEach((href, link) => link.setAttribute('href', href));
  }
}
