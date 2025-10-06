import { Injectable } from '@angular/core';
import { Company, SiteHierarchy, UserCompanySettings, UserInfo } from '@bepos/models-v1';
import { SiteService } from '@bo/core/services/data';
import { flatMap, includes } from 'lodash-es';
import { Observable, ReplaySubject } from 'rxjs';
import { first, pluck, shareReplay, switchMap, tap } from 'rxjs/operators';
import { CompanyService } from './data/company.service';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';

@Injectable({
  providedIn: 'root',
})
export class AppContext {
  user$: Observable<UserInfo>;
  companySettings$: Observable<UserCompanySettings>;
  companyId$: Observable<string>;
  company$: Observable<Company>;
  employeeId$: Observable<string>;
  employeeSitesGroup$: Observable<SiteHierarchy[]>;

  user: UserInfo;

  private userSubject = new ReplaySubject<UserInfo>(1);

  constructor(
    private siteService: SiteService,
    private companyService: CompanyService,
    private authService: AuthServiceApi // Inject AuthServiceApi
  ) {
    this.user$ = this.userSubject.asObservable().pipe(first());
    this.companySettings$ = this.user$.pipe(pluck('company_settings'));
    this.companyId$ = this.user$.pipe(pluck('company_id'));
    this.employeeId$ = this.user$.pipe(pluck('employee_id'));

    this.employeeSitesGroup$ = this.user$.pipe(
      switchMap(({ company_id, employee_id }) =>
        this.siteService.getSiteGroupsByEmployee({ company_id, employee_id })
      ),
      shareReplay(1),
    );
    this.company$ = this.companyId$.pipe(
      switchMap(id => this.companyService.getCompany({ id })),
    );

    // Initialize user data
    this.authService.getUserInfo().subscribe({
      next: (user) => {
        this.setUser(user || null); // Set null if no user is found
      },
      error: (err) => {
        console.error('Failed to initialize user:', err);
        this.setUser(null); // Ensure user$ emits even on error
      },
    });
  }

  setUser(info: UserInfo) {
    this.user = info;
    this.userSubject.next(info);
  }

  getWorkingSites() {
    if (this.user && this.user.site_groups) {
      return flatMap(this.user.site_groups.map(sg => sg.sites.map(s => s.id)));
    }
    return [];
  }

  validateWorkingSite(siteId: string) {
    const working_sites = this.getWorkingSites();
    return includes(working_sites, siteId);
  }
}
