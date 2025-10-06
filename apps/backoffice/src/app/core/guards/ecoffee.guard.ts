import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate, CanActivateChild,
  CanLoad,
  Route,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { AppContext } from '@bo/core/services/app-context.service';
import { Observable } from 'rxjs';
import { first, map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ECoffeeGuard implements CanActivate, CanLoad, CanActivateChild {
  constructor(
    public context: AppContext,
  ) {
  }

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.hasPermission();
  }

  canLoad(route: Route, segments: UrlSegment[]): Observable<boolean> | Promise<boolean> | boolean {
    return this.hasPermission();
  }

  canActivateChild(childRoute: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.hasPermission();
  }

  hasPermission(): Observable<boolean> {
    return this.context.user$.pipe(
      map(user => {
        // bypass check permissions
        return true;
        return !(user.role !== 'owner' && user.company_id === '-LrJh2qUCPNJWFApXMzW')
      }),
    );
  }
}
