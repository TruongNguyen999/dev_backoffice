import { AgmCoreModule, MapsAPILoader } from '@agm/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { AngularFireModule } from '@angular/fire';
import { AngularFireAuthModule } from '@angular/fire/auth';
import { AngularFirestoreModule } from '@angular/fire/firestore';
import { AngularFireFunctionsModule } from '@angular/fire/functions';
import { AngularFirePerformanceModule } from '@angular/fire/performance';
import { AngularFireStorageModule } from '@angular/fire/storage';
import { PreloadAllModules, RouterModule } from '@angular/router';
import { ChangePasswordModalComponent } from '@bo/change-password/change-password-modal.component';
import { ChangePasswordModalModule } from '@bo/change-password/change-password-modal.module';
import { OnlineBookingComponent } from '@bo/core/components/online-booking/online-booking.component';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { TranslocoModule } from '@ngneat/transloco';
import { ForbiddenComponent } from '@bo/pages/forbidden/forbidden.component';
import {
  en_US,
  NZ_I18N,
  NzBreadCrumbModule,
  NzIconModule,
  NzLayoutModule,
  NzMenuModule,
  NzMessageModule,
  NzModalModule,
  NzPopoverModule,
  NzSkeletonModule,
  NzToolTipModule,
} from 'ng-zorro-antd';
import { DEFAULT_CONFIG, NgForageOptions } from 'ngforage';
import {
  environment,
  firebaseConfig,
  GMAP_API_KEY,
} from '../../environments/environment';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { ShellComponent } from './components/shell/shell.component';
import { SideNavNestedComponent } from './components/side-nav-nested/side-nav-nested.component';
import { SideNavComponent } from './components/side-nav/side-nav.component';
import { routes } from './constants/routes';
import { HttpService } from './http/http.service';
import { BROWSER_GLOBALS_PROVIDERS } from './services/browser-globals';
import { BeLazyMapsAPILoader } from './services/lazy-maps-api-loader';
import { TRANSLOCO_CONFIGS } from './vendors/transloco';

@NgModule({
  declarations: [
    MainLayoutComponent,
    ShellComponent,
    SideNavComponent,
    SideNavNestedComponent,
    OnlineBookingComponent,
    PageNotFoundComponent,
    ForbiddenComponent
  ],
  imports: [
    CommonModule,
    NzBreadCrumbModule,
    HttpClientModule,
    TranslocoModule,
    RouterModule.forRoot(routes, {
      preloadingStrategy: PreloadAllModules,
    }),
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFireAuthModule,
    AngularFirestoreModule,
    AngularFireFunctionsModule,
    AngularFireStorageModule,
    ...(environment.production ? [AngularFirePerformanceModule] : []),
    NzLayoutModule,
    NzIconModule,
    NzPopoverModule,
    NzSkeletonModule,
    NzMenuModule,
    NzMessageModule,
    NzToolTipModule,
    AgmCoreModule.forRoot({
      apiKey: GMAP_API_KEY,
    }),
    NzModalModule,
    ChangePasswordModalModule,
  ],
  providers: [
    {
      provide: NZ_I18N,
      useValue: en_US,
    },
    {
      provide: HttpClient,
      useClass: HttpService,
    },
    ...TRANSLOCO_CONFIGS,
    {
      provide: DEFAULT_CONFIG,
      useValue: {
        name: 'bepos/bo',
      } as NgForageOptions,
    },
    ...BROWSER_GLOBALS_PROVIDERS,
    {
      provide: MapsAPILoader,
      useClass: BeLazyMapsAPILoader,
    },
    I18nCurrencyPipe,
  ],
  entryComponents: [
    ChangePasswordModalComponent, // Required for dynamic components in older Angular versions
  ],
  exports: [RouterModule],
})
export class CoreModule {}
