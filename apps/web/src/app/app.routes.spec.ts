import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { translocoTesting } from '../testing/transloco-testing';
import { routes } from './app.routes';

describe('app routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [provideRouter(routes)],
    });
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
});
