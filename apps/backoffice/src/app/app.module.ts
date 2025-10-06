import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import vi from '@angular/common/locales/vi';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import { NzSkeletonModule, NzSpinModule } from 'ng-zorro-antd';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import 'reflect-metadata';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { IconsProviderModule } from './icons-provider.module';
import { NgForageModule } from 'ngforage';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';

registerLocaleData(en);
registerLocaleData(vi);

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CoreModule,
    IconsProviderModule,
    NzBreadCrumbModule,
    NzSkeletonModule,
    NzSpinModule,
    LazyLoadImageModule,
    NgForageModule.forRoot(),
  ],
  providers: [{ 
    provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true 
  }],
  bootstrap: [AppComponent]
})
export class AppModule { }
