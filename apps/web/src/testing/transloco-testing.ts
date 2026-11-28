import { TranslocoTestingModule } from '@jsverse/transloco';
import es from '../i18n/es.json';

/** Real Spanish translations for component tests. */
export function translocoTesting() {
  return TranslocoTestingModule.forRoot({
    langs: { es },
    translocoConfig: { availableLangs: ['es'], defaultLang: 'es' },
    preloadLangs: true,
  });
}
