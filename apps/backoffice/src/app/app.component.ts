import { Component } from '@angular/core';
import { UserInfo } from '@bepos/models-v1';
import { AuthService } from '@bo/auth/services/auth.service';
import { UserService } from '@bo/core/services/data';
import { TranslocoService } from '@ngneat/transloco';

import 'lazysizes';
// import a plugin
import 'lazysizes/plugins/parent-fit/ls.parent-fit';
import { NzIconService } from 'ng-zorro-antd';
import { iif, Observable, of } from 'rxjs';
import { catchError, first, switchMap, tap } from 'rxjs/operators';
import { Language } from './core/constants/languages';
import { AppContext } from './core/services/app-context.service';
import { StorageKey, StorageService } from './core/services/storage.service';
import { BO_ICONS } from './shared/icons';
import { appGroupName } from '../environments/environment';
import { LocaleService } from './shared/services/locale.service';
import { mapCountryToLang } from './shared/utils/locale.utils';

@Component({
  selector: 'be-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  isLoading = false;

  constructor(
    private transloco: TranslocoService,
    private storage: StorageService,
    private iconService: NzIconService,
    private appContext: AppContext,
    private authService: AuthService,
    private userService: UserService,
    private localeService: LocaleService
  ) {
    this.authService.isAuthenticated$
      .pipe(
        first(),
        tap(() => (this.isLoading = true)),
        switchMap(isAuthenticated =>
          iif(() => isAuthenticated, this.getUserInfo(), of(null))
        ),
        switchMap(user => {
          if (user) {
            const lang = mapCountryToLang(user.country_code);
            this.transloco.setActiveLang(lang);
            this.appContext.setUser(user);
            return of(user);
          }

          // Nếu chưa có user → fallback lấy ngôn ngữ từ storage
          return this.storage.get<Language>(StorageKey.Language).pipe(
            first(),
            tap(lang => {
              const fallbackLang = lang || Language.Vietnamese;
              this.transloco.setActiveLang(fallbackLang);
            })
          );
        }),
        catchError((error): any => {
          if (error && error.error && error.error.statusCode === 401) {
            return this.authService.signOut();
          }
          return of(null);
        })
      )
      .subscribe({
        next: user => {
          this.isLoading = false;
        }
      });

    // TODO: These icons should only be loaded when user're already logged in
    Object.entries(BO_ICONS).forEach(([iconName, svg]) => {
      this.iconService.addIconLiteral(`bo:${iconName}`, svg);
    });
  }

  private getUserInfo(): Observable<UserInfo> {
    return this.storage.get<UserInfo>(StorageKey.CurrentUser).pipe(
      switchMap(userInfo =>
        iif(
          () => !!userInfo,
          of(userInfo),
          this.getUserInfoFromServerAndSave()
        )
      )
    );
  }

  private getUserInfoFromServerAndSave(): Observable<UserInfo> {
    return this.authService.authState$.pipe(
      first(),
      switchMap(() =>
        this.userService.getUserInfo({ group: appGroupName })
      ),
      switchMap(newUser =>
        this.storage.set(StorageKey.CurrentUser, newUser)
      )
    );
  }
}
