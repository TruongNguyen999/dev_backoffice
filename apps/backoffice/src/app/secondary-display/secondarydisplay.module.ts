import { CommonModule } from '@angular/common';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzTableModule } from 'ng-zorro-antd/table';
import { routes } from './constants/secondarydisplay.router';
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
import { SecondaryDisplayListComponent } from './secondary-display-list/secondary-display-list.component';
import { SecondaryDisplayCreateComponent } from './secondary-display-create/secondary-display-create.component';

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
    NzDatePickerModule,
    NzEmptyModule,
  ],
  declarations: [
    SecondaryDisplayListComponent,
    SecondaryDisplayCreateComponent
  ],
  exports: [
    SecondaryDisplayListComponent,
    SecondaryDisplayCreateComponent
  ],
  entryComponents: [
    SecondaryDisplayListComponent,
    SecondaryDisplayCreateComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SecondaryDisplayModule { }
