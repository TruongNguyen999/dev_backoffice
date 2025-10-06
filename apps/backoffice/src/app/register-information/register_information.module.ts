import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'; // Added CUSTOM_ELEMENTS_SCHEMA
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DualBoxModule } from '@bepos/web-ui';
import { TranslocoModule } from '@ngneat/transloco';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { routes } from './constants/routes';
import { RegisterInformationComponent } from './containers/register-information-list/register-information-list.component';
import {
  NzAlertModule,
  NzDatePickerModule,
  NzEmptyModule,
  NzInputNumberModule,
  NzMessageModule,
  NzNotificationModule,
  NzPopconfirmModule,
  NzSelectModule,
  NzStepsModule,
  NzTagModule,
  NzTimePickerModule,
  NzToolTipModule,
} from 'ng-zorro-antd';
import { SharedModule } from '@bo/shared/shared.module';
import { CustomerControlsModule } from '@bo/customer-controls/customer-controls.module';
import { EditorModule } from '@tinymce/tinymce-angular';
import { RegisterInformationCreateComponent } from './containers/register-information-create/register-information-create.component';
import { RegisterInformationDetailComponent } from './containers/register-information-detail/register-information-detail.component';
import { SubscriptionChangeLogPanelComponent } from './containers/subscription-change-log-panel/subscription-change-log-panel.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    TranslocoModule,
    ReactiveFormsModule,
    SharedModule,
    NzButtonModule,
    NzInputModule,
    NzCardModule,
    NzIconModule,
    NzStepsModule,
    NzInputNumberModule,
    NzSwitchModule,
    CustomerControlsModule,
    NzSpinModule,
    EditorModule,
    NzPopconfirmModule,
    NzToolTipModule,
    NzTimePickerModule,
    NzTagModule,
    NzAlertModule,
    NzMessageModule,
    NzSelectModule,
    NzFormModule,
    NzModalModule,
    NzNotificationModule,
    NzTableModule,
    NzDatePickerModule, // Add NzDatePickerModule here
    NzEmptyModule, // Add NzEmptyModule for empty state
  ],
  declarations: [
    RegisterInformationComponent,
    RegisterInformationCreateComponent,
    RegisterInformationDetailComponent,
    SubscriptionChangeLogPanelComponent,
  ],
  exports: [RegisterInformationComponent, RegisterInformationCreateComponent],
  entryComponents: [RegisterInformationCreateComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // Thêm để hỗ trợ Web Component nếu cần
})
export class RegisterInformationModule { }
