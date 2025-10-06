import { Routes } from '@angular/router';
import { AuthenticatedGuard } from '@bo/auth/guards/authenticated.guard';
import { OnlineBookingComponent } from '@bo/core/components/online-booking/online-booking.component';
import { PERMISSION } from '@bo/core/constants/permissions';
import { PermissionGuard } from '@bo/core/guards/permission.guard';
import { SuperAdminGuard } from '../guards/super-admin.guard';
import { ShellComponent } from '../components/shell/shell.component';
import { PageNotFoundComponent } from '../components/page-not-found/page-not-found.component';
import { ForbiddenComponent } from '@bo/pages/forbidden/forbidden.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/register_information',
  },
  {
    path: 'auth',
    loadChildren: () => import('@bo/auth/auth.module').then(m => m.AuthModule),
  },
  {
    path: 'access-company',
    loadChildren: () =>
      import('@bo/access-company/access.module').then(m => m.AccessModule),
  },
  {
    path: '',
    canActivate: [AuthenticatedGuard],
    canActivateChild: [AuthenticatedGuard],
    component: ShellComponent,
    children: [
      {
        path: 'dashboard',
        data: {
          permissions: [PERMISSION.CAN_ACCESS_BO_DASHBOARD],
          redirectUrl: 'reports',
        },
        loadChildren: () =>
          import('@bo/dashboard/dashboard.module').then(m => m.DashboardModule),
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('@bo/reports/reports.module').then(m => m.ReportsModule),
      },
      {
        path: 'reports-control',
        loadChildren: () =>
          import('@bo/report-control/report-control.module').then(
            m => m.ReportControlModule,
          ),
      },
      {
        path: 'reports-detailed-revenue',
        loadChildren: () =>
          import(
            '@bo/report-detailed-revenue/report-detailed-revenue.module'
          ).then(m => m.ReportDetailedRevenueModule),
      },
      {
        path: 'reports-end-day',
        loadChildren: () =>
          import('@bo/report-end-day/report-end-day.module').then(
            m => m.ReportEndDayModule,
          ),
      },
      {
        path: 'marketing',
        loadChildren: () =>
          import('@bo/marketing/marketing.module').then(m => m.MarketingModule),
      },
      {
        path: 'voucher',
        loadChildren: () =>
          import('@bo/voucher/voucher.module').then(m => m.VoucherModule),
      },
      {
        path: 'payment-method',
        loadChildren: () =>
          import('@bo/payment-method/payment-method.module').then(
            m => m.PaymentMethodModule,
          ),
      },
      {
        path: 'promotion',
        loadChildren: () =>
          import('@bo/promotion/promotion.module').then(m => m.PromotionModule),
      },

      {
        path: 'promotion-schemes',
        loadChildren: () =>
          import('@bo/promotion-schemes/promotion-schemes.module').then(
            m => m.PromotionSchemesModule,
          ),
      },
      {
        path: 'bkav-envoice',
        loadChildren: () =>
          import('@bo/bkav-envoice/bkav-envoice.module').then(
            m => m.BkavEnvoiceModule,
          ),
      },
      {
        path: 'product-promotion',
        loadChildren: () =>
          import('@bo/product-promotion/product-promotion.module').then(
            m => m.ProductPromotionModule,
          ),
      },
      {
        path: 'member',
        loadChildren: () =>
          import('@bo/member/member.module').then(m => m.MemberModule),
      },
      {
        path: 'ecom',
        loadChildren: () =>
          import('@bo/ecom/ecom.module').then(m => m.EcomModule),
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('@bo/customers/customers.module').then(m => m.CustomersModule),
      },
      {
        path: 'customer-type',
        loadChildren: () =>
          import('@bo/customer-type/customer-type.module').then(
            m => m.CustomerTypeModule,
          ),
      },

      {
        path: 'customer-debt',
        loadChildren: () =>
          import('@bo/customer-debt/customer-debt.module').then(
            m => m.CustomerDebtModule,
          ),
      },
      {
        path: 'org-structure',
        canActivate: [SuperAdminGuard],
        canActivateChild: [SuperAdminGuard],
        loadChildren: () =>
          import('@bo/org-structure/org-structure.module').then(
            m => m.OrgStructureModule,
          ),
      },
      {
        path: 'cpt-structure',
        loadChildren: () =>
          import('@bo/cpt-structure/cpt-structure.module').then(
            m => m.CptStructureModule,
          ),
      },
      {
        path: 'cash-book',
        //canLoad: [PermissionGuard],
        //canActivate: [PermissionGuard],
        data: {
          permissions: [PERMISSION.CAN_ACCESS_BO_CASH_BOOK],
          redirectUrl: 'reports',
        },
        loadChildren: () =>
          import('@bo/cash-book/cash-book.module').then(m => m.CashBookModule),
      },
      {
        path: 'cash-movement',
        loadChildren: () =>
          import('@bo/cash-category/cash-movement.module').then(
            m => m.CashMovementModule,
          ),
      },
      {
        path: 'user-profile',
        loadChildren: () =>
          import('@bo/user-profile/user-profile.module').then(
            m => m.UserProfileModule,
          ),
      },
      {
        path: 'inventory',
        loadChildren: () =>
          import('@bo/inventory/inventory.module').then(m => m.InventoryModule),
      },
      {
        path: 'location-maps',
        loadChildren: () =>
          import('@bo/location-maps/location-maps.module').then(
            m => m.LocationMapsModule,
          ),
      },
      {
        path: 'products',
        loadChildren: () =>
          import('@bo/products/products.module').then(m => m.ProductsModule),
      },
      {
        path: 'order',
        loadChildren: () =>
          import('@bo/order/order.module').then(m => m.OrderModule),
      },
      {
        path: 'supplier',
        loadChildren: () =>
          import('@bo/supplier/supplier.module').then(m => m.SupplierModule),
      },
      {
        path: 'schedule',
        loadChildren: () =>
          import('@bo/schedule/schedule.module').then(m => m.ScheduleModule),
      },
      {
        path: 'be-display',
        //canLoad: [PermissionGuard],
        //canActivate: [PermissionGuard],
        data: {
          permissions: [PERMISSION.CAN_ACCESS_BO_BEDISPLAY],
          redirectUrl: 'reports',
        },
        loadChildren: () =>
          import('@bo/be-display/be-display.module').then(
            m => m.BeDisplayModule,
          ),
      },
      {
        path: 'settings',
        //canLoad: [PermissionGuard],
        //canActivate: [PermissionGuard],
        data: {
          permissions: [PERMISSION.CAN_ACCESS_BO_SETTINGS],
          redirectUrl: 'reports',
        },
        loadChildren: () =>
          import('@bo/settings/settings.module').then(m => m.SettingsModule),
      },
      {
        path: 'hrm',
        //canLoad: [PermissionGuard],
        //canActivate: [PermissionGuard],
        data: { permissions: [], redirectUrl: 'reports' },
        loadChildren: () =>
          import('@bo/staff/staff.module').then(m => m.StaffModule),
      },
      {
        path: 'internal-training',
        loadChildren: () =>
          import('@bo/internal-training/internal-training.module').then(
            m => m.InternalTrainingModule,
          ),
      },
      {
        path: 'rating',
        loadChildren: () =>
          import('@bo/rating/rating.module').then(m => m.RatingModule),
      },
      {
        path: 'integration',
        loadChildren: () =>
          import('@bo/integration/integration.module').then(
            m => m.IntegrationModule,
          ),
      },
      {
        path: 'site',
        loadChildren: () =>
          import('@bo/site/site.module').then(m => m.SiteModule),
      },
      {
        path: 'zone',
        loadChildren: () =>
          import('@bo/zone/zone.module').then(m => m.ZoneModule),
      },
      {
        path: 'brand',
        loadChildren: () =>
          import('@bo/brand/brand.module').then(m => m.BrandModule),
      },
      {
        path: 'site-group',
        loadChildren: () =>
          import('@bo/site-group/site-group.module').then(m => m.SiteGroupModule),
      },
      {
        path: 'warehouse',
        loadChildren: () =>
          import('@bo/warehouse/warehouse.module').then(m => m.WarehouseModule),
      },
      {
        path: 'tax',
        loadChildren: () => import('@bo/tax/tax.module').then(m => m.TaxModule),
      },
      {
        path: 'account_information',
        loadChildren: () =>
          import('@bo/account_information/account_information.module').then(
            m => m.AccountInformationModule,
          ),
      },
      {
        path: 'register_information',
        canActivate: [SuperAdminGuard],
        canActivateChild: [SuperAdminGuard],
        loadChildren: () =>
          import('@bo/register-information/register_information.module').then(
            m => m.RegisterInformationModule,
          ),
      },
      {
        path: 'secondarydisplay',
        loadChildren: () =>
          import('@bo/secondary-display/secondarydisplay.module').then(
            m => m.SecondaryDisplayModule,
          ),
      },
      {
        path: 'industry',
        canActivate: [SuperAdminGuard],
        canActivateChild: [SuperAdminGuard],
        loadChildren: () =>
          import('@bo/industry/industry.module').then(m => m.IndustryModule),
      },
      {
        path: 'forbidden',
        pathMatch: 'full',
        component: ForbiddenComponent,
      }
    ],
  },
  // {
  //   path: 'online-booking',
  //   component: OnlineBookingComponent,
  // },
  {
    path: '**',
    pathMatch: 'full',
    component: PageNotFoundComponent,
  }
];
