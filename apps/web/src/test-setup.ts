// jsdom has no IndexedDB; Dexie reads it when its module loads, so it must be installed before any spec imports.
import 'fake-indexeddb/auto';

// jsdom has no matchMedia; components read prefers-reduced-motion through it.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
}
