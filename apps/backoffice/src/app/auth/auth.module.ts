import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import {
  NzButtonModule,
  NzCardModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzMessageModule, // Added for NzMessageService
  NzModalModule,
  NzSelectModule,
  NzSpinModule,
  NzToolTipModule,
} from 'ng-zorro-antd';
import { AuthComponent } from './auth.component';
import { routes } from './constants/routes';
import { SignInComponent } from './containers/sign-in/sign-in.component';
import { SplashComponent } from './containers/splash/splash.component';
import { SignUpComponent } from './containers/sign-up/sign-up.component';
import { OtpModalComponent } from './containers/sign-up/otp-modal.component';
import { ForbiddenPageComponent } from './containers/forbidden-page/forbidden-page';

@NgModule({
  declarations: [
    AuthComponent,
    SplashComponent,
    SignInComponent,
    SignUpComponent,
    OtpModalComponent,
    ForbiddenPageComponent
  ],
  entryComponents: [OtpModalComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    NzFormModule,
    NzInputModule,
    NzCardModule,
    NzIconModule,
    NzToolTipModule,
    NzButtonModule,
    NzSpinModule,
    NzMessageModule, // Added for NzMessageService
    TranslocoModule,
    NzModalModule,
    NzSelectModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: 'signIn',
    },
  ],
})
export class AuthModule { }
