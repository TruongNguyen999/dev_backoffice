import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from '@bo/auth/services/auth.service';
import { LocalisationService } from '@bo/core/services/data/localisation.service';
import { Translation, TranslocoLoader } from '@ngneat/transloco';
import { of } from 'rxjs';
import { distinctUntilChanged, map, switchMap } from 'rxjs/operators';

@Injectable()
export class PrivateLangLoader implements TranslocoLoader {
  constructor(
    private http: HttpClient,
    private localisationService: LocalisationService,
    private authService: AuthService
  ) {
  }

  getTranslation(langPath: string) {
    return this.authService.isAuthenticated$.pipe(
      distinctUntilChanged(),
      switchMap(isAuthenticated => {
        return this.http
          .disableApiPrefix()
          .get<Translation>(`/assets/i18n/${langPath}.json`, {
            headers: { cache: 'no-cache' }
          })
          .pipe(map(trans => ({ isAuthenticated, trans })));
      }),
      switchMap(({ trans, isAuthenticated }) => {
        if (isAuthenticated) {
          return this.localisationService
            .getLocalisations(langPath)
            .pipe(map(remoteTrans => ({ ...trans, ...remoteTrans })));
        }
        return of(trans);
      })
    );
  }
}
