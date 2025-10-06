import { Routes } from '@angular/router';
import { OverallSalesByProductTypeComponent } from '@bo/reports-sale/containers/overall-sales-by-product-type/overall-sales-by-product-type.component';
import { OverallSalesByTypeComponent } from '@bo/reports-sale/containers/overall-sales-by-type/overall-sales-by-type.component';
import { PackageRedeemHistoryComponent } from '@bo/reports-sale/containers/package-redeem-history/package-redeem-history.component';
import { PackageUsageDetailComponent } from '@bo/reports-sale/containers/package-usage-detail/package-usage-detail.component';
import { PackageUsageComponent } from '@bo/reports-sale/containers/package-usage/package-usage.component';
import { ReturnSalesComponent } from '@bo/reports-sale/containers/return-sales/return-sales.component';
import { SaleDetailComponent } from '@bo/reports-sale/containers/sale-detail/sale-detail.component';
import { SalesByAdjustmentProgramComponent } from '@bo/reports-sale/containers/sales-by-adjustment-program/sales-by-adjustment-program.component';
import { SalesByCategoryDetailComponent } from '@bo/reports-sale/containers/sales-by-category-detail/sales-by-category-detail.component';
import { SalesByCategoryComponent } from '@bo/reports-sale/containers/sales-by-category/sales-by-category.component';
import { SalesByCustomerComponent } from '@bo/reports-sale/containers/sales-by-customer/sales-by-customer.component';
import { SalesByIntervalComponent } from '@bo/reports-sale/containers/sales-by-interval/sales-by-interval.component';
import { SalesByProductComponent } from '@bo/reports-sale/containers/sales-by-product/sales-by-product.component';
import { SalesByStaffDetailComponent } from '@bo/reports-sale/containers/sales-by-staff-detail/sales-by-staff-detail.component';
import { SalesByStaffComponent } from '@bo/reports-sale/containers/sales-by-staff/sales-by-staff.component';
import { ServiceByCustomerComponent } from '@bo/reports-sale/containers/service-by-customer/service-by-customer.component';
import { VoidedSalesComponent } from '@bo/reports-sale/containers/voided-sales/voided-sales.component';
import { OverallSalesLayoutComponent } from '../containers/overall-sales-layout/overall-sales-layout.component';
import { OverallSalesComponent } from '../containers/overall-sales/overall-sales.component';
import { SalesHistoryComponent } from '../containers/sales-history/sales-history.component';
import { ServiceByStaffComponent } from '../containers/service-by-staff/service-by-staff.component';
import { ReportsSaleComponent } from '../reports-sale.component';

export const routes: Routes = [
  {
    path: '',
    component: ReportsSaleComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: '/reports',
      },
      {
        path: 'sales-by-location',
        component: OverallSalesLayoutComponent,
        children: [
          {
            path: '',
            component: OverallSalesComponent,
            pathMatch: 'full',
          },
          {
            path: 'site/:site_id/:type/:id',
            component: SalesByProductComponent,
          },
          {
            path: 'site/:site_id/:type',
            component: OverallSalesByTypeComponent,
          },
          {
            path: 'sale-detail/:order_id',
            component: SaleDetailComponent,
          },
        ],
      },
      {
        path: 'sales-by-product-type',
        component: OverallSalesLayoutComponent,
        children: [
          {
            path: '',
            component: OverallSalesByProductTypeComponent,
            pathMatch: 'full',
          },
          {
            path: ':type',
            component: OverallSalesByTypeComponent,
          },
          {
            path: ':type/:id',
            component: SalesByProductComponent,
          },
        ],
      },
      {
        path: 'voided-sales',
        component: VoidedSalesComponent,
      },
      {
        path: 'return-sales-by-type/:type',
        component: ReturnSalesComponent,
      },
      {
        path: 'return-sales/:site_id',
        component: ReturnSalesComponent,
      },
      {
        path: 'package-usage',
        children: [
          {
            path: '',
            component: PackageUsageComponent,
            pathMatch: 'full',
          },
          {
            path: ':id',
            component: PackageUsageDetailComponent,
          },
        ],
      },
      {
        path: 'package-redeem-history',
        component: PackageRedeemHistoryComponent,
      },
      {
        path: 'onhold-sales',
        loadChildren: () => import('@bo/reports-onhold-sales/reports-onhold-sales.module')
          .then(m => m.ReportsOnholdSalesModule),
      },
      {
        path: 'by-customer',
        component: SalesByCustomerComponent,
      },
      {
        path: 'history',
        component: SalesHistoryComponent,
      },
      {
        path: 'by-adjustment-program',
        component: SalesByAdjustmentProgramComponent,
      },
      {
        path: 'by-interval',
        component: SalesByIntervalComponent,
      },
      {
        path: 'by-category',
        component: SalesByCategoryComponent,
      },
      {
        path: 'by-category/:id',
        component: SalesByCategoryDetailComponent,
      },
      {
        path: 'sales-by-staff',
        children: [
          {
            path: '',
            component: SalesByStaffComponent,
          },
          {
            path: 'detail',
            component: SalesByStaffDetailComponent,
          },
        ],
      },
      {
        path: 'service-by-staff',
        component: ServiceByStaffComponent,
      },
      {
        path: 'service-by-customer',
        component: ServiceByCustomerComponent,
      },
    ],
  },
];
