import { ComponentFixture, TestBed } from '@angular/core/testing';
import { translocoTesting } from '../../../testing/transloco-testing';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { Kiko, lighten } from './kiko';

function stubReducedMotion(reduced: boolean) {
  const listeners: (() => void)[] = [];
  const query = {
    matches: reduced,
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('matchMedia', () => query);
  return {
    set(value: boolean) {
      query.matches = value;
      listeners.forEach((fn) => fn());
    },
  };
}

describe('Kiko', () => {
  const animations: { cancel: ReturnType<typeof vi.fn> }[] = [];
  const animate = vi.fn(() => {
    const animation = { cancel: vi.fn() };
    animations.push(animation);
    return animation;
  });
  const speak = vi.fn(() => Promise.resolve('silent' as const));

  async function create(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<Kiko>> {
    const fixture = TestBed.createComponent(Kiko);
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  const el = (fixture: ComponentFixture<Kiko>) => fixture.nativeElement as HTMLElement;
  const idleAnimations = (fixture: ComponentFixture<Kiko>) =>
    el(fixture).querySelectorAll('animateTransform, animate').length;

  beforeEach(() => {
    animations.length = 0;
    animate.mockClear();
    speak.mockClear();
    Element.prototype.animate = animate as unknown as Element['animate'];
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [{ provide: SpokenPrompt, useValue: { speak } }],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the bubble on play() and hides it after 1.8 s', async () => {
    stubReducedMotion(false);
    const fixture = await create();
    vi.useFakeTimers();

    fixture.componentInstance.play();
    fixture.detectChanges();
    expect(el(fixture).querySelector('.bubble')).not.toBeNull();

    vi.advanceTimersByTime(1799);
    fixture.detectChanges();
    expect(el(fixture).querySelector('.bubble')).not.toBeNull();

    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(el(fixture).querySelector('.bubble')).toBeNull();
  });

  it('hops, flaps and opens the beak, and a second tap restarts instead of stacking', async () => {
    stubReducedMotion(false);
    const fixture = await create();
    expect(idleAnimations(fixture)).toBeGreaterThan(0);

    fixture.componentInstance.play();
    expect(animate).toHaveBeenCalledTimes(4);

    fixture.componentInstance.play();
    expect(animate).toHaveBeenCalledTimes(8);
    animations.slice(0, 4).forEach((a) => expect(a.cancel).toHaveBeenCalled());
  });

  it('stays still with reduced motion but still shows the bubble', async () => {
    stubReducedMotion(true);
    const fixture = await create();

    expect(idleAnimations(fixture)).toBe(0);
    fixture.componentInstance.play();
    fixture.detectChanges();
    expect(animate).not.toHaveBeenCalled();
    expect(el(fixture).querySelector('.bubble')).not.toBeNull();
  });

  it('reacts when the reduced-motion setting changes', async () => {
    const setting = stubReducedMotion(false);
    const fixture = await create();
    expect(idleAnimations(fixture)).toBeGreaterThan(0);

    setting.set(true);
    fixture.detectChanges();
    expect(idleAnimations(fixture)).toBe(0);
  });

  it('stays still when motion is off', async () => {
    stubReducedMotion(false);
    const fixture = await create({ motion: false });
    expect(idleAnimations(fixture)).toBe(0);
  });

  it('is a labelled button that speaks its greeting when tapped', async () => {
    stubReducedMotion(false);
    const fixture = await create();
    const button = el(fixture).querySelector('button');

    expect(button?.getAttribute('aria-label')).toBe('Kiko, el loro');
    button?.click();
    expect(speak).toHaveBeenCalledWith('kiko.hola');
  });

  it('renders no button when not interactive', async () => {
    stubReducedMotion(false);
    const fixture = await create({ interactive: false });

    expect(el(fixture).querySelector('button')).toBeNull();
    expect(el(fixture).querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('sizes the drawing at 1.2× its width', async () => {
    stubReducedMotion(false);
    const svg = el(await create({ size: 100 })).querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('100');
    expect(svg?.getAttribute('height')).toBe('120');
  });
});

describe('lighten', () => {
  it.each([
    ['#e8413c', 0.35, '#f08480'],
    ['#2f80ed', 0.35, '#78acf3'],
    ['#000000', 0.5, '#808080'],
    ['#ffffff', 0.35, '#ffffff'],
    ['#123456', 0, '#123456'],
  ])('lightens %s by %s to %s', (hex, amount, expected) => {
    expect(lighten(hex, amount)).toBe(expected);
  });
});
