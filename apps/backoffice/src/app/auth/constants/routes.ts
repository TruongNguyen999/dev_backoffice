import { Routes } from '@angular/router';
import { AuthComponent } from '../auth.component';
import { SignInComponent } from '../containers/sign-in/sign-in.component';
import { SplashComponent } from '../containers/splash/splash.component';
import { SignUpComponent } from '../containers/sign-up/sign-up.component';
import { ForbiddenPageComponent } from '../containers/forbidden-page/forbidden-page';

export const routes: Routes = [
  {
    path: '',
    component: AuthComponent,
    children: [
      {
        path: 'splash',
        component: SplashComponent,
      },
      {
        path: 'sign-in',
        component: SignInComponent,
      },
      {
        path: 'sign-up',
        component: SignUpComponent,
      },
      {
        path: '',
        redirectTo: 'sign-in',
        pathMatch: 'full',
      },
      {
        path: '403',
        component: ForbiddenPageComponent
      }
    ],
  },
];
