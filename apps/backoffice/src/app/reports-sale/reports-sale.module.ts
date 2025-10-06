import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BeGridModule } from '@bepos/web-ui';
import { OverallSalesByTypeComponent } from '@bo/reports-sale/containers/overall-sales-by-type/overall-sales-by-type.component';
import { SalesByCategoryDetailComponent } from '@bo/reports-sale/containers/sales-by-category-detail/sales-by-category-detail.component';
import { SalesByProductComponent } from '@bo/reports-sale/containers/sales-by-product/sales-by-product.component';
import { SharedModule } from '@bo/shared/shared.module';
import { TranslocoModule } from '@ngneat/transloco';
import { LazyLoadImageModule } from 'ng-lazyload-image';
import { NzButtonModule, NzCardModule, NzIconModule, NzInputModule, NzTableModule } from 'ng-zorro-antd';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { CustomerPaymentDetailComponent } from './components/customer-payment-detail/customer-payment-detail.component';
import { SaleByCategoryNestedTableComponent } from './components/sale-by-category-nested-table/sale-by-category-nested-table.component';
import { SaleByCategoryTableComponent } from './components/sale-by-category-table/sale-by-category-table.component';
import { routes } from './constants/routes';
import { OverallSalesLayoutComponent } from './containers/overall-sales-layout/overall-sales-layout.component';
import { OverallSalesComponent } from './containers/overall-sales/overall-sales.component';
import { PackageRedeemHistoryComponent } from './containers/package-redeem-history/package-redeem-history.component';
import { PackageUsageDetailComponent } from './containers/package-usage-detail/package-usage-detail.component';
import { PackageUsageComponent } from './containers/package-usage/package-usage.component';
import { ReturnSalesComponent } from './containers/return-sales/return-sales.component';
import { SaleDetailComponent } from './containers/sale-detail/sale-detail.component';
import { SalesByAdjustmentProgramComponent } from './containers/sales-by-adjustment-program/sales-by-adjustment-program.component';
import { SalesByCategoryComponent } from './containers/sales-by-category/sales-by-category.component';
import { SalesByCustomerComponent } from './containers/sales-by-customer/sales-by-customer.component';
import { SalesByIntervalComponent } from './containers/sales-by-interval/sales-by-interval.component';
import { SalesByStaffComponent } from './containers/sales-by-staff/sales-by-staff.component';
import { SalesHistoryComponent } from './containers/sales-history/sales-history.component';
import { ServiceByStaffComponent } from './containers/service-by-staff/service-by-staff.component';
import { VoidedSalesComponent } from './containers/voided-sales/voided-sales.component';
import { ReportsSaleComponent } from './reports-sale.component';
import { OverallSalesByProductTypeComponent } from './containers/overall-sales-by-product-type/overall-sales-by-product-type.component';
import { SalesByStaffDetailComponent } from './containers/sales-by-staff-detail/sales-by-staff-detail.component';
import { ServiceByCustomerComponent } from './containers/service-by-customer/service-by-customer.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    TranslocoModule,
    NzButtonModule,
    ReactiveFormsModule,
    NzIconModule,
    NzTableModule,
    NzCardModule,
    NzInputModule,
    NzModalModule,
    NzSpinModule,
    BeGridModule,
    LazyLoadImageModule,
  ],
  declarations: [
    ReportsSaleComponent,
    OverallSalesComponent,
    SalesHistoryComponent,
    OverallSalesByTypeComponent,
    OverallSalesLayoutComponent,
    SalesByProductComponent,
    SaleDetailComponent,
    VoidedSalesComponent,
    ReturnSalesComponent,
    PackageUsageComponent,
    PackageUsageDetailComponent,
    SalesByCustomerComponent,
    SalesByAdjustmentProgramComponent,
    SalesByIntervalComponent,
    SalesByCategoryComponent,
    SalesByCategoryDetailComponent,
    PackageRedeemHistoryComponent,
    CustomerPaymentDetailComponent,
    SalesByStaffComponent,
    ServiceByStaffComponent,
    SaleByCategoryTableComponent,
    SaleByCategoryNestedTableComponent,
    OverallSalesByProductTypeComponent,
    SalesByStaffDetailComponent,
    ServiceByCustomerComponent
  ],
  entryComponents: [
    CustomerPaymentDetailComponent
  ],
  providers: [
    NzModalService,
  ]
})
export class ReportsSaleModule {}
