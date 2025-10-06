import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageKey, StorageService } from '@bo/core/services';
import { AppContext } from '@bo/core/services/app-context.service';
import { ToastService } from '@bo/shared/services/toast.service';
import { Observable, of } from 'rxjs';
import { catchError, finalize, first, switchMap, tap } from 'rxjs/operators';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';
import { appGroupName } from 'apps/backoffice/src/environments/environment';
import ErrorHandlerCustom from '@bo/core/http/error-handler-custom.intercepter';

@Component({
  selector: 'be-sign-in',
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.scss'],
})
export class SignInComponent implements OnInit {
  formGroup: FormGroup;
  loading = false;

  style = {
    backgroundImage: 'url(/assets/img/loginbg.png)',
    backgroundSize: 'cover',
  };

  constructor(
    private fb: FormBuilder,
    private authServiceApi: AuthServiceApi,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private toast: ToastService,
    private appContext: AppContext,
    private storage: StorageService,
  ) { }

  ngOnInit() {
    this.formGroup = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });

    // Check authentication status
    this.loading = true;
    this.authServiceApi.isAuthenticated$
      .pipe(
        first(),
        switchMap(isAuthenticated => {
          if (isAuthenticated) {
            const returnUrl =
              this.activatedRoute.snapshot.queryParamMap.get('returnUrl') ||
              '/dashboard';
            return this.router.navigateByUrl(returnUrl).then(success => {
              return of(null);
            });
          }
          return of(null);
        }),
        catchError(err => {
          console.error('Error checking authentication:', err);
          return of(null);
        }),
        finalize(() => (this.loading = false)),
      )
      .subscribe();
  }

  onLoginClick() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched(); // Mark fields as touched to show validation errors
      this.toast.error('Vui lòng nhập email và mật khẩu hợp lệ');
      return;
    }

    this.loading = true;
    const { email: username, password } = this.formGroup.value;
    let returnUrl = '/access-company/list';
    // this.activatedRoute.snapshot.queryParamMap.get('returnUrl') ||
    // '/access-company/list';

    this.authServiceApi
      .signIn({ username, password })
      .pipe(
        switchMap(res => {
          if (res && res['data']) {
            if (res.error == 0) {
              let user = res['data']['user'];
              user.access_token = res['data']['accessToken'];
              user.refresh_token = res['data']['refreshToken'];
              if (!user.country_code) {
                user.country_code = 'VN';
              }
              this.authServiceApi.user = user;
              this.appContext.setUser(user);

              if (user && user.is_super_admin == true) returnUrl = '/register_information';
              return this.storage.set(StorageKey.CurrentUser, user).pipe(
                switchMap(() => this.authServiceApi.getUserInfo()),
                tap(() => {
                  this.router.navigateByUrl(returnUrl).then(success => {
                    // if (success) {
                    //   this.toast.success('Đăng nhập thành công');
                    // }
                  });
                }),
              );
            } else {
              this.toast.error(res.msg || 'Đăng nhập thất bại');
              return of(null);
            }
          }
        }),
        catchError(error => {
          const {message} = ErrorHandlerCustom(error);
          this.toast.error(message || 'Đăng nhập thất bại');
          return of(null);
        }),
        finalize(() => (this.loading = false)),
      )
      .subscribe();
  }
}
