import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { StorageService, StorageKey } from '../services/storage.service';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SuperAdminGuard implements CanActivate, CanActivateChild {
  
  constructor(
    private storage: StorageService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | boolean {
    return this.checkSuperAdminAccess();
  }

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | boolean {
    return this.canActivate(route, state);
  }

  private checkSuperAdminAccess(): Observable<boolean> {
    return this.storage.get(StorageKey.CurrentUser).pipe(
      map((userData: any) => {
        if (!userData) {
          this.router.navigate(['/auth/sign-in']);
          return false;
        }

        let user: any;
        try {
          user = typeof userData === 'string' ? JSON.parse(userData) : userData;
        } catch (e) {
          console.error('Error parsing user data:', e);
          this.router.navigate(['/auth/sign-in']);
          return false;
        }

        if (!user || !user.is_super_admin) {
          this.router.navigate(['/dashboard']);
          return false;
        }

        return true;
      }),
      catchError(error => {
        console.error('Super admin guard error:', error);
        this.router.navigate(['/auth/sign-in']);
        return of(false);
      })
    );
  }
}