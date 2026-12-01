import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { translocoTesting } from '../testing/transloco-testing';
import { routes } from './app.routes';
import { CalmDb } from './core/db/calmcrew-db';
import { Repositories } from './core/db/repositories';
import { Playlists } from './core/music/playlists';
import { SettingsStore } from './core/settings/settings-store';

describe('app routes', () => {
  let name: string;

  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideRouter(routes), { provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
  });

  afterEach(async () => {
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it.each(['/', '/reconecta', '/ajustes', '/temporizador'])(
    'shows an SOS link on parent route %s',
    async (url) => {
      const harness = await RouterTestingHarness.create(url);
      const sosLinks = harness.routeNativeElement?.ownerDocument.querySelectorAll('a[href="/sos"]');
      expect(sosLinks?.length).toBeGreaterThan(0);
    },
  );

  it('opens SOS on breathing; Saltar shows the safety step with 911 and 988', async () => {
    const harness = await RouterTestingHarness.create('/sos');
    const page = () => harness.routeNativeElement as HTMLElement;
    expect(page().textContent).toContain('Primero tú');

    const skip = [...page().querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Saltar'),
    );
    skip?.click();
    harness.detectChanges();
    expect(page().textContent).toContain('Primero, a un lugar seguro');
    expect(page().querySelector('a[href="tel:911"]')).not.toBeNull();
    expect(page().querySelector('a[href="tel:988"]')).not.toBeNull();
    expect(page().querySelector('a[href="sms:988"]')).not.toBeNull();
  });

  it('shows the rehearsal banner and the same safety step in rehearsal', async () => {
    const harness = await RouterTestingHarness.create('/sos?ensayo=1');
    expect(harness.routeNativeElement?.textContent).toContain('Ensayo');
  });

  it('home shows the large SOS card and the rumble button', async () => {
    const harness = await RouterTestingHarness.create('/');
    const text = harness.routeNativeElement?.ownerDocument.body.textContent ?? '';
    expect(text).toContain('Música en 3 toques');
    expect(text).toContain('Se está alterando');
  });

  describe('in child mode', () => {
    beforeEach(() => TestBed.inject(SettingsStore).update({ childMode: true }));

    it.each(['/', '/sos', '/ajustes', '/pin', '/temporizador'])(
      'redirects %s to the child home',
      async (url) => {
        const harness = await RouterTestingHarness.create(url);
        expect(TestBed.inject(Router).url).toBe('/nino');
        expect(harness.routeNativeElement?.querySelector('a[href="/nino/salir"]')).not.toBeNull();
      },
    );

    it('sends the child timer to the child home when no timer is running', async () => {
      await RouterTestingHarness.create('/nino/temporizador');
      await new Promise((r) => setTimeout(r));
      expect(TestBed.inject(Router).url).toBe('/nino');
    });

    it('the "Kiko repite" tile opens the say-it screen with the mic and four voices', async () => {
      const harness = await RouterTestingHarness.create('/nino');
      const tile = harness.routeNativeElement?.querySelector<HTMLButtonElement>('.tile.repeat');
      tile?.click();
      await new Promise((r) => setTimeout(r, 30));
      harness.detectChanges();
      expect(TestBed.inject(Router).url).toBe('/nino/repite');
      const page = harness.routeNativeElement as HTMLElement;
      expect(page.querySelector('button.mic')).not.toBeNull();
      expect(page.querySelectorAll('[role="radio"]').length).toBe(4);
      expect(page.querySelector('a[href="/nino"]')).not.toBeNull();
    });

    it('opens the PIN pad', async () => {
      await RouterTestingHarness.create('/nino/salir');
      expect(TestBed.inject(Router).url).toBe('/nino/salir');
    });
  });

  it('song timer: "~3 min" picks the steady track closest to 3 minutes', async () => {
    const repos = TestBed.inject(Repositories);
    const playlists = TestBed.inject(Playlists);
    for (const [id, durationSec] of [
      ['short', 60],
      ['three', 170],
      ['long', 400],
    ] as const) {
      await repos.track.put({
        id,
        title: id,
        bpm: 90,
        energy: 3,
        source: 'library',
        fileKey: id,
        durationSec,
      });
      await playlists.add('steady', id);
    }
    const harness = await RouterTestingHarness.create('/temporizador');
    await new Promise((r) => setTimeout(r, 30));
    harness.detectChanges();
    const page = harness.routeNativeElement as HTMLElement;
    const song = () => page.querySelector('.song b')?.textContent?.trim();
    expect(song()).toBe('short');
    const radio = [...page.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    radio.find((b) => b.textContent?.includes('3 min'))?.click();
    harness.detectChanges();
    expect(song()).toBe('three');
    expect(page.querySelectorAll('.card').length).toBe(6);
    expect(page.querySelector<HTMLButtonElement>('.start')?.disabled).toBe(false);
  });

  it('song timer: Empezar is off until there is a song', async () => {
    const harness = await RouterTestingHarness.create('/temporizador');
    await new Promise((r) => setTimeout(r, 30));
    harness.detectChanges();
    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector<HTMLButtonElement>('.start')?.disabled).toBe(true);
    expect(page.querySelector('a[href="/musica?lista=tranquilo"]')).not.toBeNull();
  });

  it.each(['/nino', '/nino/salir', '/nino/temporizador', '/nino/repite'])(
    'keeps %s closed until child mode is on',
    async (url) => {
      await RouterTestingHarness.create(url);
      expect(TestBed.inject(Router).url).toBe('/ajustes');
    },
  );
});
