import { inject, Injectable, isDevMode, provideAppInitializer } from '@angular/core';
import {
  provideTransloco,
  Translation,
  TranslocoLoader,
  TranslocoService,
} from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

const LANGUAGES: Record<string, () => Promise<{ default: Translation }>> = {
  es: () => import('../../../i18n/es.json'),
};

// Translations ship inside the bundle so they are always available offline.
@Injectable({ providedIn: 'root' })
class BundledTranslationLoader implements TranslocoLoader {
  async getTranslation(lang: string): Promise<Translation> {
    const load = LANGUAGES[lang];
    if (!load) throw new Error(`Unknown language: ${lang}`);
    return (await load()).default;
  }
}

/** Spanish-only Transloco setup, loaded before the first screen renders. */
export function provideI18n() {
  return [
    provideTransloco({
      config: {
        availableLangs: Object.keys(LANGUAGES),
        defaultLang: 'es',
        fallbackLang: 'es',
        reRenderOnLangChange: false,
        prodMode: !isDevMode(),
      },
      loader: BundledTranslationLoader,
    }),
    provideAppInitializer(() => firstValueFrom(inject(TranslocoService).load('es'))),
  ];
}
