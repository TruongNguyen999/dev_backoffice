import { PrivateLangLoader } from '@bo/core/components/shell/private-lang-loader.service';
import { TRANSLOCO_CONFIG, TRANSLOCO_LOADER, TranslocoConfig } from '@ngneat/transloco';
import { environment } from '../../../../environments/environment';
import { Language } from '../../constants/languages';


export const TRANSLOCO_CONFIGS = [
  {
    provide: TRANSLOCO_CONFIG,
    useValue: {
      reRenderOnLangChange: true,
      availableLangs: [
        Language.English,
        Language.Vietnamese
      ],
      prodMode: environment.production,
      defaultLang: Language.English,
      fallbackLang: Language.English,
      flatten: {
        aot: environment.production,
      },
    } as TranslocoConfig
  },
  {
    provide: TRANSLOCO_LOADER,
    useClass: PrivateLangLoader
  }
];
