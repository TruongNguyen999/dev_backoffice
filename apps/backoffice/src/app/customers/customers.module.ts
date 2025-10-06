import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImportModule } from '@bo/import/import.module';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { SharedModule } from '@bo/shared/shared.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import {
  NzAlertModule,
  NzButtonModule,
  NzCardModule,
  NzCheckboxModule,
  NzCollapseModule,
  NzDatePickerModule,
  NzEmptyModule,
  NzFormModule,
  NzIconModule,
  NzInputModule,
  NzInputNumberModule,
  NzModalModule,
  NzPopconfirmModule,
  NzProgressModule,
  NzSelectModule,
  NzSpinModule,
  NzTabsModule,
  NzTimelineModule,
  NzUploadModule
} from 'ng-zorro-antd';
import { CrmActivitiesTimelineItemComponent } from './components/crm-activities-timeline-item/crm-activities-timeline-item.component';
import { CrmActivitiesTimelineComponent } from './components/crm-activities-timeline/crm-activities-timeline.component';
import { CrmCreateChannelComponent } from './components/crm-create-channel/crm-create-channel.component';
import { CrmCreateNextActionComponent } from './components/crm-create-next-action/crm-create-next-action.component';
import { CrmLogActivityFormComponent } from './components/crm-log-activity-form/crm-log-activity-form.component';
import { CrmUpcomingAppointmentsComponent } from './components/crm-upcoming-appointments/crm-upcoming-appointments.component';
import { PackageDetailsComponent } from './components/package-details/package-details.component';
import { routes } from './constants/routes';
import { CustomerAppointmentsHistoryComponent } from './containers/customer-appoinments-history/customer-appointments-history.component';
import { CustomerDetailsComponent } from './containers/customer-details/customer-details.component';
import { CustomerGalleryComponent } from './containers/customer-gallery/customer-gallery.component';
import { CustomerImportComponent } from './containers/customer-import/customer-import.component';
import { CustomerListComponent } from './containers/customer-list/customer-list.component';
import { CustomerPackagesComponent } from './containers/customer-packages/customer-packages.component';
import { CustomerSalesHistoryComponent } from './containers/customer-sales-history/customer-sales-history.component';
import { CustomerSummaryComponent } from './containers/customer-summary/customer-summary.component';
import { CustomerTopProductsComponent } from './containers/customer-top-products/customer-top-products.component';
import { CustomersComponent } from './customers.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    TranslocoModule,
    NzButtonModule,
    ReactiveFormsModule,
    NzInputNumberModule,
    FormsModule,
    NzCardModule,
    NzInputModule,
    NzIconModule,
    NzDatePickerModule,
    NzUploadModule,
    NzProgressModule,
    NzAlertModule,
    NzSelectModule,
    NzCheckboxModule,
    NzFormModule,
    NzSpinModule,
    NzTabsModule,
    NzCollapseModule,
    NzEmptyModule,
    NzModalModule,
    NzTimelineModule,
    NzPopconfirmModule,
    ImportModule,
    CustomerControlsModule
  ],
  declarations: [
    CustomerListComponent,
    CustomersComponent,
    CustomerImportComponent,
    CustomerDetailsComponent,
    CustomerSummaryComponent,
    CustomerTopProductsComponent,
    CustomerPackagesComponent,
    CustomerAppointmentsHistoryComponent,
    CustomerSalesHistoryComponent,
    PackageDetailsComponent,
    CustomerGalleryComponent,
    CrmActivitiesTimelineComponent,
    CrmUpcomingAppointmentsComponent,
    CrmLogActivityFormComponent,
    CrmCreateNextActionComponent,
    CrmCreateChannelComponent,
    CrmActivitiesTimelineItemComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: 'crm'
    }
  ],
})
export class CustomersModule {}
