import { HttpErrorResponse, HttpEvent, HttpHandler, HttpHeaders, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';
import { Observable, of, throwError } from 'rxjs';
import { catchError, first, map, switchMap, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { NzMessageService } from 'ng-zorro-antd';
import { StorageKey, StorageService } from '../services/storage.service';

const jwtHelper = new JwtHelperService();

@Injectable({
  providedIn: 'root',
})
export class AuthorizationTokenInterceptor implements HttpInterceptor {
  constructor(
    private authServiceApi: AuthServiceApi,
    private router: Router,
    private message: NzMessageService,
    private storage: StorageService,
  ) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip interceptor for non-API requests
    if (!request.url.includes(environment.serverUrl) && !request.url.includes(environment.apiUrl)) {
      return next.handle(request);
    }

    // Wait for isAuthenticated$ to ensure user is restored
    return this.authServiceApi.isAuthenticated$.pipe(
      first(),
      switchMap(() => this.getToken()),
      switchMap(token => {
        if (token) {
          return this.storage.get(StorageKey.CurrentSiteId).pipe(
            switchMap(siteId => {
              const headers: any = {
                Authorization: `Bearer ${token}`,
                ui_mode: 'backoffice'
              };

              if (siteId) {
                headers['x-site-id'] = siteId;
              }

              const modifiedRequest = request.clone({
                setHeaders: headers
              });

              return next.handle(modifiedRequest);
            })
          );
        }
        return next.handle(request);
      }),
      catchError(error => {
        if (error.status === 401) {
          this.authServiceApi.signOut().subscribe();
          this.router.navigate(['/auth/sign-in']);
        }
        if (error.status === 403 || error.error === 1006) {
          // this.router.navigate(['/auth/403']);
          this.message.error('You do not have permission to access this resource.');
        }
        return throwError(() => error);
      })
    );
  }

  private getToken(): Observable<string | null> {
    return this.authServiceApi.getAccessToken().pipe(
      switchMap(token => {
        if (!token) {
          return of(null); // Không có token, trả ngay
        }

        const isExpired = jwtHelper.isTokenExpired(token, 60);
        if (isExpired) {
          // Nếu token hết hạn, gọi refreshToken() để lấy token mới
          return this.authServiceApi.refreshToken();
        }

        return of(token); // Token còn hạn, trả ra token
      }),
      catchError(err => {
        console.error('Error while getting token:', err);
        return of(null);
      })
    );
  }

  // private refreshToken(): Observable<string | null> {
  //   return this.authServiceApi.refreshToken().pipe(
  //     map(newAccessToken => newAccessToken),
  //     catchError(error => {
  //       console.error('Error refreshing token, redirecting to sign-in', error);
  //       this.authServiceApi.signOut().subscribe();
  //       this.router.navigate(['/auth/sign-in']);
  //       return of(null);
  //     })
  //   );
  // }
}