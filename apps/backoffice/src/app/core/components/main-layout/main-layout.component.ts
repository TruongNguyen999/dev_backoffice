import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { UserInfo } from '@bepos/models-v1';
import { AuthServiceApi } from '@bo/auth/services/auth.api.service';
import { IMenu } from '@bo/core/models/menu';
import { AppContext } from '@bo/core/services/app-context.service';
import { SettingService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';
import { TranslocoService } from '@ngneat/transloco';
import { get, memoize } from 'lodash-es';
import {
  NzI18nService,
  NzModalService,
  NzPopoverDirective,
} from 'ng-zorro-antd';
import { en_GB, vi_VN } from 'ng-zorro-antd/i18n';
import { forkJoin, Observable, of, Subject } from 'rxjs';
import { catchError, finalize, first, startWith, takeUntil } from 'rxjs/operators';
import { ChangePasswordModalComponent } from '../../../change-password/change-password-modal.component';
import { Language, LANGUAGE_NAME } from '../../constants/languages';
import { StorageKey, StorageService } from '../../services/storage.service';
import { HttpClient } from '@angular/common/http';
import { IApiResponse } from '@bo/core/models';
import { environment } from 'apps/backoffice/src/environments/environment';

const menus: IMenu[] = [
  {
    name: 'home',
    icon: 'home',
    routerLink: '/dashboard',
    codePermissions: 'PORTAL:HOME'
  },
  {
    name: 'inventory_stock_in_out',
    icon: 'container',
    codePermissions: 'PORTAL:WAREHOUSE',
    children: [
      {
        name: 'goods_management',
        routerLink: '#',
        codePermissions: 'PORTAL:PRODUCT_MANAGEMENT',
        children: [
          {
            name: 'product_categories',
            routerLink: '/inventory/product-categories',
            permissionKey: 'portal.product_categories',
            codePermissions: 'PORTAL:PRODUCT_CATEGORY'
          },
          {
            name: 'product_list.label',
            routerLink: '/inventory/products',
            permissionKey: 'portal.product_list.label',
            codePermissions: 'PORTAL:PRODUCT'
          },
          {
            name: 'barcode.print',
            routerLink: '/order/printBarcode',
            permissionKey: 'portal.printBarcode',
            codePermissions: 'PORTAL:PRINT_BARCODE'
          },
          {
            name: 'price_list',
            routerLink: '/inventory/price-list',
            permissionKey: 'portal.price_list',
            codePermissions: 'PORTAL:PRICE_LIST'
          },
          {
            name: 'attribute',
            routerLink: '/inventory/product-attributes',
            permissionKey: 'portal.attribute',
            codePermissions: 'PORTAL:PRODUCT_ATTRIBUTE'
          },
        ],
      },
      {
        name: 'warehouse_coordination',
        routerLink: '#',
        codePermissions: 'PORTAL:WAREHOUSE_OPERATION',
        children: [
          {
            name: 'inventory',
            routerLink: '/warehouse/list',
            permissionKey: 'portal.inventory',
            codePermissions: 'PORTAL:WAREHOUSE'
          },
          {
            name: 'inventory.min_max_stock',
            routerLink: '/inventory/stock-control',
            permissionKey: 'portal.inventory.min_max_stock',
            codePermissions: 'PORTAL:STOCK_CONTROL'
          },
          {
            name: 'inventory.opening_stock_declaration',
            routerLink: '/inventory/stock-initial',
            permissionKey: 'portal.inventory.opening_stock_declaration',
            codePermissions: 'PORTAL:STOCK_INIT'
          },
          {
            name: 'menus.inventory.purchase_receipts',
            routerLink: '/inventory/purchase-receipts',
            permissionKey: 'portal.inventory.purchase_receipts',
            codePermissions: 'PORTAL:IMPORT'
          },
          {
            name: 'menus.inventory.purchase_issues',
            routerLink: '/inventory/purchase-issues',
            permissionKey: 'portal.inventory.purchase_issues',
            codePermissions: 'PORTAL:EXPORT'
          },
          {
            name: 'menus.inventory.stock_check',
            routerLink: '/inventory/stock-check',
            permissionKey: 'portal.inventory.stock_check.title',
            codePermissions: 'PORTAL:STOCK_CHECK'
          },
          {
            name: 'inventory.internal_transfer',
            routerLink: '/inventory/transfer-orders',
            permissionKey: 'portal.inventory.internal_transfer',
            codePermissions: 'PORTAL:STOCK_TRANSFER'
          },
        ],
      },
      {
        name: 'menus.purchase',
        icon: '',
        codePermissions: 'PORTAL:PURCHASE',
        children: [
          {
            name: 'inventory.purchase_requests',
            routerLink: '/inventory/purchase-requests',
            permissionKey: 'portal.inventory.purchase_requests',
            codePermissions: 'PORTAL:PR'
          },
          {
            name: 'inventory.purchase_orders',
            routerLink: '/inventory/purchase-orders',
            permissionKey: 'portal.inventory.purchase_orders',
            codePermissions: 'PORTAL:PO'
          },
          {
            name: 'inventory.order.summary_order',
            routerLink: '/inventory/order-summary',
            permissionKey: 'portal.inventory.order.summary_order',
            codePermissions: 'PORTAL:ORDER_SUMMARY'
          },
        ],
      },
    ],
  },
  {
    name: 'sale',
    icon: 'tag',
    routerLink: '#',
    codePermissions: 'PORTAL:SELLOUT',
    children: [
      {
        name: 'order_management',
        routerLink: '/order/list',
        permissionKey: 'portal.order_managerment',
        codePermissions: 'PORTAL:ORDER'
      },
    ],
  },
  {
    name: 'o2o_multichannel_integration',
    icon: 'database',
    routerLink: '#',
    codePermissions: 'PORTAL:PARTNER',
    children: [
      {
        name: 'customer',
        routerLink: '/customers/list',
        permissionKey: 'portal.customer',
        codePermissions: 'PORTAL:CUSTOMER'
      },
      {
        name: 'customer_type',
        routerLink: '/customer-type/list',
        permissionKey: 'portal.customer_type',
        codePermissions: 'PORTAL:CUSTOMER_TYPE'
      },
      {
        name: 'supplier_master',
        routerLink: '/supplier/list',
        permissionKey: 'portal.supplier_master',
        codePermissions: 'PORTAL:SUPPLIER'
      },
    ],
  },
  {
    name: 'menus.promotion',
    icon: 'profile',
    codePermissions: 'PORTAL:PROMOTION_MANAGEMENT',
    children: [
      {
        name: 'program_promotion',
        routerLink: '/promotion/list',
        permissionKey: 'portal.program_promotion',
        codePermissions: 'PORTAL:PROMOTION'
      },
      {
        name: 'coupon_voucher',
        routerLink: '/voucher/list',
        permissionKey: 'portal.coupon_voucher',
        codePermissions: 'PORTAL:VOUCHER'
      },
    ],
  },
  {
    icon: 'dollar',
    name: 'cash-book',
    routerLink: '/cash-movement',
    permissionKey: 'portal.cash_book',
    codePermissions: 'PORTAL:CASHBOOK'
  },
  {
    name: 'reports',
    icon: 'fund',
    routerLink: '/reports',
    codePermissions: 'PORTAL:REPORT',
    children: [
      {
        name: 'menus.detailed_import_export_report',
        routerLink: '/reports/inventory/detailed-import-export',
        permissionKey: 'portal.detailed_import_export_report',
        codePermissions: 'PORTAL:REPORT_DETAIL_IMPORT_EXPORT'
      },
      {
        name: 'detailed_import_export_by_transaction',
        routerLink: '/reports/inventory/detailed-import-export-by-transaction',
        permissionKey: 'portal.detailed_import_export_by_transaction',
        codePermissions: 'PORTAL:REPORT_DETAIL_IMPORT_EXPORT_BY_TRANSACTION'
      },
      {
        name: 'import_export_stock_report',
        routerLink: '/reports/inventory/import-export-stock',
        permissionKey: 'portal.import_export_stock_report',
        codePermissions: 'PORTAL:REPORT_IMPORT_EXPORT_STOCK'
      },
      {
        name: 'menus.inventory_stock_report',
        routerLink: '/reports/inventory/inventory-stock-report',
        permissionKey: 'portal.inventory_stock_report',
        codePermissions: 'PORTAL:REPORT_STOCK'
      },
      {
        name: 'warehouse_transfer_report_by_date',
        routerLink: '/reports/inventory/warehouse-transfer-report-by-date',
        permissionKey: 'portal.warehouse_transfer_report_by_date',
        codePermissions: 'PORTAL:REPORT_STOCK_TRANSFER_BY_DATE'
      },
      {
        name: 'warehouse_transfer_report',
        routerLink: '/reports/inventory/warehouse-transfer-report',
        permissionKey: 'portal.warehouse_transfer_report',
        codePermissions: 'PORTAL:REPORT_STOCK_TRANSFER'
      },
      {
        name: 'inventory_adjustment_difference',
        routerLink: '/reports/inventory/inventory-adjustment-difference',
        permissionKey: 'portal.inventory_adjustment_difference',
        codePermissions: 'PORTAL:REPORT_STOCK_ADJUSTMENT_CHECK'
      },
      {
        name: 'reports_end_day',
        routerLink: '/reports-end-day',
        permissionKey: 'portal.reports_end_day',
        codePermissions: 'PORTAL:REPORT_END_POS_SESSION'
      },
      {
        name: 'report.detailed_revenue_report',
        routerLink: '/reports-detailed-revenue',
        permissionKey: 'portal.report.detailed_revenue_report',
        codePermissions: 'PORTAL:REPORT_DETAIL_REVENUE'
      },
    ],
  },
  {
    name: 'hrm',
    icon: 'team',
    routerLink: '/hrm',
    codePermissions: 'PORTAL:HRM',
    children: [
      {
        name: 'personnel_information',
        routerLink: '/hrm/list',
        permissionKey: 'portal.personnel_information',
        codePermissions: 'PORTAL:EMPLOYEE'
      },
      {
        name: 'roles',
        routerLink: '/hrm/roles',
        permissionKey: 'portal.roles',
        codePermissions: 'PORTAL:ROLE'
      },
      {
        name: 'staff.account',
        routerLink: '/hrm/user',
        permissionKey: 'portal.staff.account',
        codePermissions: 'PORTAL:USER'
      },
    ],
  },
  {
    name: 'system_configuration',
    icon: 'setting',
    routerLink: '/site',
    codePermissions: 'PORTAL:SYSTEM_CONFIG',
    children: [
      {
        name: 'menus.cpt_structure',
        routerLink: '/cpt-structure/list',
        permissionKey: 'portal.site',
        codePermissions: 'PORTAL:CPT_STRUCTURE'
      },
      {
        name: 'tax-vat',
        routerLink: '/tax/list',
        permissionKey: 'portal.tax_vat',
        codePermissions: 'PORTAL:TAX'
      },
      {
        name: 'electronic_invoice',
        routerLink: '/bkav-envoice/list',
        permissionKey: 'portal.electronic_invoice',
        codePermissions: 'PORTAL:EINVOICE'
      },
      // {
      //   name: 'Màn hình phụ',
      //   routerLink: '/secondarydisplay',
      //   permissionKey: 'portal.electronic_invoice',
      //   codePermissions: 'PORTAL:EXTEND_SCREEN'
      // },
      {
        name: 'payment_delivery_integration',
        routerLink: '/payment-method/list',
        permissionKey: 'portal.payment_delivery_integration',
        codePermissions: 'PORTAL:PAYMENT_METHOD'
      },
      {
        name: 'ecommerce_integration',
        routerLink: '/payment-method/list',
        codePermissions: 'PORTAL:ECOMMERCE',
        children: [
          {
            name: 'ecom_product_sync',
            routerLink: '/ecom/product',
            permissionKey: 'portal.ecom_product_sync',
            codePermissions: 'PORTAL:SYNC_PRODUCT'
          },
          {
            name: 'Sales_order_synchronization',
            routerLink: '/ecom/order',
            permissionKey: 'portal.Sales_order_synchronization',
            codePermissions : 'PORTAL:SYNC_ORDER'
          },
          {
            name: 'ecom_return_voucher_synchronization',
            routerLink: '/ecom/return',
            permissionKey: 'portal.ecom_return_voucher_synchronization',
            codePermissions: 'PORTAL:SYNC_ORDER_RETURN'
          },
          {
            name: 'sync_sites',
            routerLink: '/ecom/sites',
            permissionKey: 'portal.sync_sites',
            codePermissions: 'PORTAL:SYNC_SITE'
          },
        ],
      },
    ],
  },
  {
    name: 'auth.registration_info',
    icon: 'idcard',
    routerLink: '/register_information',
    superAdminOnly: true,
    permissionKey: 'portal.auth.registration_info',
  },
  // Quản lý ngành hàng
  {
    name: 'industry_management',
    icon: 'shopping',
    superAdminOnly: true,
    routerLink: '#',
    children: [
      {
        name: 'industry_product_group.list',
        routerLink: '/industry/product-groups',
        superAdminOnly: true,
      },
      {
        name: 'industry_product.list',
        routerLink: '/industry/products',
        superAdminOnly: true,
      },
      {
        name: 'industry_tax.list',
        routerLink: '/industry/taxes',
        superAdminOnly: true,
      },
      {
        name: 'industry_unit.list',
        routerLink: '/industry/units',
        superAdminOnly: true,
      },
    ],
  },

  // Cấu trúc doanh nghiệp
  {
    name: 'Danh sách doanh nghiệp ',
    superAdminOnly: true,
    icon: 'apartment',
    routerLink: '/org-structure/list',
  },
];

const antLocales = {
  [Language.Vietnamese]: vi_VN,
  [Language.English]: en_GB,
};

@Component({
  selector: 'be-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  @ViewChild('languagePopover', { static: true, read: NzPopoverDirective })
  languagePopover: NzPopoverDirective;

  isCollapsed = false;
  language = Language;
  currentLang: Language;
  languageNames = LANGUAGE_NAME;
  menus = [];
  private userCurrent: any;

  getProfileImage = memoize(url => {
    url = url || '/assets/img/portrait_placeholder.png';
    return { backgroundImage: `url(${url})` };
  });

  private destroyed$ = new Subject();
  breadcrumb: any[] = [];
  private prefixPath = `${environment.apiUrl}`;
  constructor(
    private transloco: TranslocoService,
    private storage: StorageService,
    private authService: AuthServiceApi,
    private router: Router,
    private nzI18nService: NzI18nService,
    public context: AppContext,
    public header: HeaderService,
    private settingService: SettingService,
    private modalService: NzModalService,
    private http: HttpClient
    
  ) {
    transloco.langChanges$
      .pipe(
        startWith<Language>(transloco.getActiveLang() as Language),
        takeUntil(this.destroyed$),
      )
      .subscribe(lang => {
        this.currentLang = lang;
        this.nzI18nService.setLocale(antLocales[lang]);
      });
  }

  getBreadcrumb(path: string): any[] {
    return this.getBreadcrumbRecursive(path, this.menus);
  }

  private getBreadcrumbRecursive(path: string, menu: any[]): any[] {
    for (const item of menu) {
      // 1️⃣ Nếu là placeholder ('#'), không consider như match, nhưng vẫn xét children
      const isPlaceholder = item.routerLink === '#';

      // 2️⃣ Nếu đúng link, và không phải placeholder → tìm thấy leaf
      if (!isPlaceholder && item.routerLink === path) {
        return [item];
      }

      // 3️⃣ Dù placeholder hay không, nếu có children thì đệ quy
      if (item.children) {
        const found = this.getBreadcrumbRecursive(path, item.children);
        if (found.length) {
          // Nếu tìm thấy sâu trong children, ghép parent lại
          return [item, ...found];
        }
      }
    }

    // 4️⃣ Base case không tìm thấy
    return [];
  }

  ngOnInit() {
    console.log('Starting ngOnInit'); // Debug
    this.router.events.subscribe(() => {
      const path = this.router.url.split('?')[0]; // Loại bỏ query params nếu có
      this.breadcrumb = this.getBreadcrumb(path).map(b => ({
        label: b.name, // dùng transloco: {{ crumb.label | transloco }}
        link: b.routerLink !== '#' ? b.routerLink : null,
      }));
    });
    const observables = {
      currentUser: this.storage.get('currentUser').pipe(
        first(),
        catchError(err => {
          return of(null); // Định nghĩa kiểu rõ ràng
        }),
      ) as Observable<string | null | object>, // Định nghĩa kiểu cho currentUser
      user: this.context.user$.pipe(
        catchError(err => {
          return of(null); // Định nghĩa kiểu rõ ràng
        }),
      ) as Observable<UserInfo | null>, // Định nghĩa kiểu cho user$
      settings: this.settingService.getSetting().pipe(
        catchError(err => {
          return of({ data: null }); // Định nghĩa kiểu rõ ràng
        }),
      ) as Observable<{ data: any }>, // Định nghĩa kiểu cho settings
    };

    observables.currentUser.subscribe(data =>
      console.log('---------------------------- Storage currentUser:', data),
    );
    observables.user.subscribe(data =>
      console.log('-------------------------- Context user$:', data),
    );

    observables.settings.subscribe(data => console.log('Settings:', data));

    forkJoin([
      observables.currentUser,
      observables.user,
      observables.settings,
    ]).subscribe({
      next: ([userCurrentData, user, settings]) => {
        console.log('forkJoin completed:', { userCurrentData, user, settings }); // Debug
        try {
          this.userCurrent = userCurrentData
            ? typeof userCurrentData === 'string'
              ? JSON.parse(userCurrentData)
              : userCurrentData
            : null;

          //this.currentUserPermission
        } catch (e) {
          console.error('JSON parse error for userCurrentData:', e);
          this.userCurrent = null;
        }
        console.log('userCurrent:', this.userCurrent); // Debug
          let userData =
          settings['data'] &&
          settings['data']['Companies'] &&
          settings['data']['Companies'][0]
            ? settings['data']['Companies'][0]
            : {};
        let addons =
          settings['data'] &&
          settings['data']['Companies'] &&
          settings['data']['Companies'][1] &&
          settings['data']['Companies'][1]['addons']
            ? settings['data']['Companies'][1]['addons']
            : {};
        this.menus = [
          ...this.applyHideRecursive(menus, userData, addons),
          {
            name: 'internal_training.title',
            icon: 'book',
            routerLink: '/internal-training',
            hide: !get(userData, 'company_settings.internal_training.enable'),
          },
        ];
        if(!this.userCurrent.is_admin && !this.userCurrent.is_super_admin){
          this.getPermission();
        } else {
          this.isLoading = true;
        }

      },
      error: err => {
        console.error('forkJoin error:', err); // Debug
      },
      complete: () => console.log('forkJoin completed'), // Debug
    });
  }

  filterMenusByPermissions(menus: IMenu[], permissions: string[]): IMenu[] {
    return menus
      .map(menu => {
        const filteredChildren = menu.children ? this.filterMenusByPermissions(menu.children, permissions) : [];

        if (!menu.codePermissions || permissions.includes(menu.codePermissions) || filteredChildren.length > 0) {
          return {
            ...menu,
            ...(filteredChildren.length > 0 ? { children: filteredChildren } : {}) // chỉ thêm nếu có
          } as IMenu;
        }
        return null;
      }).filter((menu): menu is IMenu => menu !== null);
  }

  isLoading = false;

  getPermission() {
    this.http.get<IApiResponse<{ Employee: any }>>(`${this.prefixPath}/user-roles/permissions`,{headers: { platform: 'PORTAL' }})
    .pipe(finalize(() => {
          this.isLoading = true;
        })
      ).subscribe(
        (res: any) => {
          this.menus =  this.filterMenusByPermissions(this.menus, res.data.menus);
           const hasHome = res.data.menus.includes("PORTAL:HOME");
          if(!hasHome){
            this.router.navigate(['/forbidden']);
          }
          this.isLoading = true;
        },() => {
          this.isLoading = true;
        });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  applyHideRecursive(items: IMenu[], userData: any, addons: any[]): any[] {
    return items.map(item => {
      const newItem: IMenu = {
        ...item,
        hide: this.isHidedRoute({
          menuItem: item,
          user: userData,
          addons: addons,
        }),
      };

      if (item.children && Array.isArray(item.children)) {
        newItem.children = this.applyHideRecursive(
          item.children,
          userData,
          addons,
        );
      }
      return newItem;
    });
  }

  isHidedRoute({
    menuItem,
    user,
    addons,
  }: {
    menuItem: IMenu;
    user: UserInfo;
    addons: Object;
  }) {
    if (this.userCurrent.is_super_admin) {
      // Super admin chỉ thấy menu có superAdminOnly = true
      return !menuItem.superAdminOnly;
    }

    // User thường không thấy menu superAdminOnly
    return menuItem.superAdminOnly;
  }

  changeLanguage(lang: Language) {
    if (this.currentLang === lang) {
      return;
    }

    this.storage.set(StorageKey.Language, lang).subscribe(() => {
      this.transloco.setActiveLang(lang);
      this.storage.set(StorageKey.Language, lang).subscribe();
      this.context.user$.pipe(first()).subscribe(user => {
        if (user) {
          const updatedUser = {
            ...user,
            country_code: lang === 'vi' ? 'VN' : 'EN',
          };
          this.context.setUser(updatedUser);
        }
      });
    });

    if (this.languagePopover) {
      this.languagePopover.hide();
    }
  }

  signOut() {
    this.authService.signOut().subscribe({
      next: () => {
        this.context.setUser(null);
        this.router.navigateByUrl('/auth/sign-in');
      },
      error: error => {
        console.error('Sign out error', error);
        this.context.setUser(null);
        this.router.navigateByUrl('/auth/sign-in');
      },
    });
  }

  changePassword() {
    const userId = this.userCurrent.uid;

    if (!userId) {
      // this.msg.error('User ID not found. Please log in again.');
      return;
    }
    this.modalService.create({
      nzTitle: 'Đổi mật khẩu',
      nzContent: ChangePasswordModalComponent,
      nzComponentParams: {
        userId: userId,
      },
      nzFooter: [
        {
          label: 'Hủy',
          onClick: instance => instance.closeModal(),
        },
        {
          label: 'Cập nhật',
          type: 'primary',
          onClick: instance => instance.onSubmit(),
        },
      ],
      nzOnCancel: () => {
        // Optionally reset the form if needed
      },
    });
  }
}
