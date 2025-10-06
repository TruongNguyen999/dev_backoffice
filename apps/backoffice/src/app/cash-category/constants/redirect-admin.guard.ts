import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class RedirectAdminGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    try {
      const userStr = localStorage.getItem('currentUser');
      if (!userStr) {
        this.router.navigate(['/cash-movement/list-admin']);
        return false;
      }

      const user = JSON.parse(userStr);
      const { is_admin, is_super_admin } = user;

      if (is_admin && is_super_admin) {
        this.router.navigate(['/cash-movement/list-super-admin']);
      } else {
        this.router.navigate(['/cash-movement/list-admin']);
      }
      return false;
    } catch (err) {
      this.router.navigate(['/cash-movement/list-admin']);
      return false;
    }
  }
}
