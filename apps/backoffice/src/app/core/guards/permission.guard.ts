import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  CanActivateChild,
  CanLoad,
  Route,
  Router,
  RouterStateSnapshot,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { AppContext } from '@bo/core/services/app-context.service';
import { get } from 'lodash-es';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class PermissionGuard implements CanActivate, CanActivateChild, CanLoad {
  constructor(
    private context: AppContext,
    private router: Router,
  ) {
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    const permissions = route.data.permissions as Array<string>;
    const redirectUrl = route.data.redirectUrl as string;

    return this.hasPermission(permissions, redirectUrl);
  }

  canLoad(route: Route, segments: UrlSegment[]): Observable<boolean> | Promise<boolean> | boolean {
    return this.hasPermission(route.data.permissions, route.data.redirectUrl);
  }

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.canActivate(route, state);
  }

  hasPermission(permissions: Array<string>, redirectUrl: string): Observable<boolean> {
    return this.context.user$.pipe(
      map(user => {
        // bypass check permissions
        return true;

        if (user && (user.role === 'owner' || user.is_admin)) return true;

        const isPassGuard = permissions.some(permission => get(user, ['permissions', permission], false));
        if (!isPassGuard && redirectUrl) {
          this.router.navigate([redirectUrl]);
        }

        return isPassGuard;
      }),
    );
  }

}
