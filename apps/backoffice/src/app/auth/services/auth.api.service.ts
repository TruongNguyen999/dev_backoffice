import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { StorageKey, StorageService } from '@bo/core/services';
import { defer, Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { environment } from 'apps/backoffice/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthServiceApi {
  public isAuthenticated$: Observable<boolean>;
  public user: any = null;
  public permissions: any = null;

  constructor(private http: HttpClient, private storage: StorageService,) {
    // Monitor localStorage changes for debugging
    window.addEventListener('storage', (event) => {
      if (event.key === 'access_token' || event.key === 'currentUser') {
        console.warn('localStorage modified externally:', event.key, event.newValue);
      }
    });

    this.isAuthenticated$ = this.storage.get(StorageKey.CurrentUser).pipe(
      catchError(err => {
        // console.error('StorageService get error:', err);
        return of(null); // Handle StorageService failure
      }),
      switchMap((user: any) => {
        const localUser = localStorage.getItem('currentUser');
        if (localUser) {
          try {
            this.user = JSON.parse(localUser);
            this.storage.set(StorageKey.CurrentUser, this.user).subscribe({
              error: err => console.error('StorageService set error:', err),
            });
            return of(true);
          } catch (e) {
            // console.error('Error parsing localUser:', e);
            return of(false);
          }
        }
        if (user) {
          this.user = user;
          this.storage.set(StorageKey.CurrentUser, this.user).subscribe({
            error: err => console.error('StorageService set error:', err),
          });
          return of(true);
        }
        return of(false);
      }),
      catchError(err => {
        if (err.status === 401) {
          this.user = null;
          localStorage.removeItem('currentUser');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          this.storage.clear().subscribe({
            error: err => console.error('StorageService clear error:', err),
          });
        }
        return of(false);
      }),
      tap(isAuthenticated => console.log('isAuthenticated$', isAuthenticated)),
    );
  }

  isAuthenticated(): Observable<boolean> {
    return this.isAuthenticated$;
  }

  signIn({
    username,
    password,
  }: {
    username: string;
    password: string;
  }): Observable<any> {
    return this.http
      .post<any>(`${environment.apiUrl}/auth/login`, {
        email: username,
        password,
      })
      .pipe(
        tap(response => {
          if (
            response.data.user &&
            response.data.accessToken &&
            response.data.refreshToken
          ) {
            let user = response.data.user;
            user.access_token = response.data.accessToken;
            user.refresh_token = response.data.refreshToken;
            user.expires_at = response.data.expiresAt || Date.now() + 3600 * 1000; // Default to 30 minute

            this.user = user;
            this.isAuthenticated$ = of(true);

            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('access_token', user.access_token);
            localStorage.setItem('refresh_token', user.refresh_token);
            this.storage.set(StorageKey.CurrentUser, user).subscribe({
              error: err => console.error('StorageService set error:', err),
            });
            // gọi dưới cùng để access_token đã đc lưu
            // this.mePermission().toPromise();
          }
        }),
        catchError(error => {
          return throwError(() => ({
            status: error.status,
            message: error.msg || error.message || 'An error occurred during login',
            error: error.error || error,
          }));
        }),
      );
  }

  signOut(): Observable<void> {
    return defer(() => {
      return this.storage.clear().pipe(
        tap(() => {
          this.user = null;
          this.isAuthenticated$ = of(false);
          localStorage.removeItem('currentUser');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }),
        catchError(err => {
          console.error('Error during signOut:', err);
          this.user = null;
          this.isAuthenticated$ = of(false);
          localStorage.removeItem('currentUser');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          this.storage.clear().subscribe({
            error: err => console.error('StorageService clear error:', err),
          });
          return of(void 0);
        }),
      );
    });
  }

  getAccessToken(): Observable<string | null> {
    const token = this.user && this.user.access_token ? this.user.access_token : localStorage.getItem('access_token');

    if (!token) {
      console.warn('Access token is undefined or missing');
      return of(null);
    }

    if (this.user.expires_at && Date.now() >= this.user.expires_at) {
      console.warn('Access token expired, refreshing...');
      return this.refreshToken().pipe(
        // tap(newToken => console.log('New access token:', newToken)),
        catchError(err => {
          console.error('Failed to refresh token:', err);
          return of(null);
        })
      );
    }

    return of(token);
  }

  getUserInfo(): Observable<any> {
    if (this.user) {
      return of(this.user);
    }
    return this.storage.get(StorageKey.CurrentUser).pipe(
      catchError(err => {
        console.error('StorageService get error:', err);
        return of(null);
      }),
      switchMap(userInfo => {
        if (userInfo) {
          this.user = userInfo;
          return of(userInfo);
        }
        const localUser = localStorage.getItem('currentUser');
        if (localUser) {
          try {
            this.user = JSON.parse(localUser);
            this.storage.set(StorageKey.CurrentUser, this.user).subscribe({
              error: err => console.error('StorageService set error:', err),
            });
            return of(this.user);
          } catch (e) {
            console.error('Error parsing localUser:', e);
            return throwError(() => new Error('Invalid user data in localStorage'));
          }
        }
      }),
    );
  }

  refreshToken(): Observable<string> {
    const refreshToken = this.user && this.user.refresh_token ? this.user.refresh_token : localStorage.getItem('refresh_token');
    if (!refreshToken) {
      console.error('No refresh token available');
      return throwError(() => new Error('No refresh token available'));
    }
    const body = { refresh_token: refreshToken };
    return this.http
      .post<{ data: { accessToken: string; expiresAt?: number } }>(
        `${environment.apiUrl}/auth/refresh-token`,
        body,
      )
      .pipe(
        map(response => {
          if (!response.data.accessToken) {
            console.error('No accessToken in refresh response');
            throw new Error('No accessToken in refresh response');
          }
          const newAccessToken = response.data.accessToken;
          this.user = this.user || {};
          this.user.access_token = newAccessToken;
          // Use expiresAt from response if available, else default to 1 hour
          this.user.expires_at = response.data.expiresAt
            ? response.data.expiresAt * 1000 // Convert seconds to milliseconds
            : Date.now() + 3600 * 1000;
          localStorage.setItem('access_token', newAccessToken);
          localStorage.setItem('currentUser', JSON.stringify(this.user));
          this.storage.set(StorageKey.CurrentUser, this.user).subscribe({
            error: err => console.error('StorageService set error:', err),
          });
          return newAccessToken;
        }),
        catchError(error => {
          console.error('Error refreshing token', error);
          return throwError(() => error);
        }),
      );
  }
}