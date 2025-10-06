import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SiteService } from '@bo/core/services/data';
import { CompanyService } from '@bo/core/services/data/company.service';
import { StorageKey, StorageService } from '@bo/core/services/storage.service';
import { finalize, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { IApiResponse } from '@bo/core/models';
import { NzMessageService } from 'ng-zorro-antd/message';
import { TranslocoService } from '@ngneat/transloco';
import ErrorHandlerCustom from '@bo/core/http/error-handler-custom.intercepter';

interface Company {
  email: string;
  phone: string;
  name: string;
  address: string;
  subDomain: string;
  industry: string;
  website: string;
  image: string;
  status: string;
}

@Component({
  selector: 'app-access',
  templateUrl: './access.component.html',
  styleUrls: ['./access.component.scss'],
})
export class AccessComponent implements OnInit {
  @Input() onCompanySelected!: (company: Company) => void;

  rows: any[] = [];
  company: Company;
  isLoading = false;
  isSupperAdmin = false;
  searchKeyword = '';
  selectedIndustry = '';
  selectedStatus = '';

  pageSize = 10;
  pageIndex = 1;
  total = 0;

  constructor(
    private companyService: CompanyService,
    private siteService: SiteService,
    private router: Router,
    private storage: StorageService,
    private http: HttpClient,
    private message: NzMessageService,
    private transloco: TranslocoService
  ) { }

  ngOnInit(): void {
    this.loadBusinesses();
  }

  loadBusinesses(): void {
    this.isLoading = true;
    const queryParams: any = {
      page: this.pageIndex,
      limit: this.pageSize,
    };
    if (this.searchKeyword.trim()) {
      queryParams.search = this.searchKeyword.trim();
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    this.isSupperAdmin = currentUser.is_super_admin || currentUser.is_admin;

    // Lấy thông tin công ty
    this.companyService.findOne(currentUser.company_id).subscribe({
      next: async res => {
        this.company = res;
        this.isLoading = false;
      },
      error: err => {
        this.isLoading = false;
      }
    });

    // Lấy danh sách chi nhánh thuộc công ty
    // console.log('----------------------------- currentUser.company_id', currentUser.company_id);
    this.siteService.getSitesByCompany(currentUser.company_id).subscribe({
      next: async res => {
        this.rows = this.isSupperAdmin === true
          ? res
          : (res || []).filter(site =>
            currentUser.role_sites.some(role => role.site_id === site.id)
          );
      },
    });
  }
  onSearch(): void {
    this.pageIndex = 1;
    this.loadBusinesses();
  }

  onSelect(site: any) {
    // console.log('----------------------------- Selected site id:', site.id);
    this.storage.set(StorageKey.CurrentSiteId, site.id)
      .pipe(
        // Switch to get operation after set completes
        switchMap(() => this.storage.get(StorageKey.CurrentSiteId))
      )
      .subscribe({
        next: (currentSiteId: string) => {
          // console.log('----------------------------- currentSiteId', currentSiteId);
          if(site){
            this.getPermission(site);
          } else {
            this.router.navigateByUrl('/dashboard');
          }
        },
        error: (err) => {
          console.error('❌ Storage operation failed:', err);
        }
      }); 
  }

  onImageError(event: any) {
    event.target.src = '/assets/img/default-company.png';
  }

  getPermission(site: any) {
    this.http.get<IApiResponse<{ Employee: any }>>(`${environment.apiUrl}/user-roles/permissions`,{headers: { platform: 'PORTAL' }}).pipe(
        finalize(() => {
          this.isLoading = false;
        })
      ).subscribe((res: any) => {
          if(res && res.data && res.data.menus.length === 0){
            this.message.error(this.transloco.translate(`You_dont_have_permission_to_access`) `${site.name}`);
          } else {
          this.router.navigateByUrl('/dashboard');
          }
        }, (err) => {
          const {message} = ErrorHandlerCustom(err);
          this.message.error(message || this.transloco.translate(`You_dont_have_permission_to_access`) `${site.name}`);
        });
    }
}
