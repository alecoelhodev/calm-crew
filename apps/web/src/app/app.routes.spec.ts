import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { translocoTesting } from '../testing/transloco-testing';
import { routes } from './app.routes';
import { CalmDb } from './core/db/calmcrew-db';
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

  it('opens the SOS safety step at /sos', async () => {
    const harness = await RouterTestingHarness.create('/sos');
    expect(harness.routeNativeElement?.textContent).toContain('Primero, a un lugar seguro');
    expect(harness.routeNativeElement?.querySelector('a[href="tel:911"]')).not.toBeNull();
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

    it('opens the PIN pad', async () => {
      await RouterTestingHarness.create('/nino/salir');
      expect(TestBed.inject(Router).url).toBe('/nino/salir');
    });
  });

  it.each(['/nino', '/nino/salir'])('keeps %s closed until child mode is on', async (url) => {
    await RouterTestingHarness.create(url);
    expect(TestBed.inject(Router).url).toBe('/ajustes');
  });
});
